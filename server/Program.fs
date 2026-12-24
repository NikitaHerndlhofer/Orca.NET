// Adapted from csharp-ls 0.28.0's MIT-licensed Lsp/Server.fs.
// All requests share its scheduler, Roslyn solution and unsaved documents.
module Orca.CSharp.Program

open System
open Ionide.LanguageServerProtocol.JsonRpc
open Ionide.LanguageServerProtocol.Server
open Ionide.LanguageServerProtocol.Types
open CSharpLanguageServer.Logging
open CSharpLanguageServer.Lsp
open CSharpLanguageServer.Lsp.Client
open CSharpLanguageServer.Lsp.Workspace
open CSharpLanguageServer.Runtime.JsonRpc
open CSharpLanguageServer.Runtime.RequestScheduling
open CSharpLanguageServer.Runtime.ServerStateLoop
open CSharpLanguageServer.Types
open CSharpLanguageServer.Util

let readOnly handler (actor: MailboxProcessor<ServerEvent>) (request: JsonRpcRequestContext) = async {
    let! ctx = actor.PostAndAsyncReply(fun reply ->
        EnterRequestContext(request.RequestOrdinal, request.MethodName, ReadOnly, request.CancellationTokenSource, reply))
    let mutable update = LspWorkspaceUpdate.Empty
    try
        let parameters = request.Params.Value |> LSPAny.fromJsonElement |> deserialize
        let! locations, changes = async {
            try return! handler ctx parameters
            with ex ->
                let cause = ex.GetBaseException()
                if not (request.CancellationTokenSource |> Option.exists (fun c -> c.IsCancellationRequested)) then
                    Console.Error.WriteLine("orca-nav failure " + cause.GetType().Name)
                return raise ex
        }
        update <- changes
        return Ok (serialize locations).JsonElement
    finally
        actor.Post(LeaveRequestContext(request.RequestOrdinal, update))
}

type DocumentOwnerParams = { File: string }

let documentOwner (context: RequestContext) (p: DocumentOwnerParams) = async {
    let! _, loaded = context.LoadWorkspaceFolder(Uri(p.File).AbsoluteUri)
    let owners =
        match loaded with
        | Some solution ->
            solution.GetDocumentIdsWithFilePath(p.File)
            |> Seq.choose (fun id ->
                let doc = solution.GetDocument(id)
                if isNull doc || isNull doc.Project.FilePath then None
                else Some {| Project = doc.Project.FilePath; Display = String.concat "/" (Seq.append doc.Folders [doc.Name]) |})
            |> Seq.distinct
            |> Seq.truncate 2
            |> Seq.toArray
        | None -> [||]
    return owners, LspWorkspaceUpdate.Empty
}

let startServer args =
    let solution = args |> Array.tryHead
    let config = { CSharpConfiguration.Default with solutionPathOverride = solution }
    Logging.setupLogging Microsoft.Extensions.Logging.LogLevel.Information
    let actor = MailboxProcessor.Start(serverEventLoop { ServerState.Empty with Config = config; Workspace = LspWorkspace.Empty })
    use input = Console.OpenStandardInput()
    use output = Console.OpenStandardOutput()
    let transport = startJsonRpcTransport input output None (fun rpc ->
        let client = new CSharpLspClient(sendJsonRpcNotification rpc, sendJsonRpcCall rpc)
        actor.Post(ServerStarted(client, fun () -> getJsonRpcStats rpc))
        let calls, notifications = Server.configureRpcTransport config actor rpc
        calls
        |> Map.add "textDocument/implementation" (readOnly Implementation.handle actor)
        |> Map.add "orca/references" (readOnly Navigation.references actor)
        |> Map.add "orca/contract" (readOnly Implementation.contract actor)
        |> Map.add "orca/documentOwner" (readOnly documentOwner actor)
        |> Map.add "orca/externalDefinition" (readOnly ExternalDefinition.handle actor)
        |> Map.add "orca/workspaceSymbolPage" (readOnly WorkspaceSymbols.page actor)
        |> Map.add "orca/releaseSymbolPage" (readOnly WorkspaceSymbols.release actor)
        |> Map.add "workspace/symbol" (readOnly WorkspaceSymbols.handle actor), notifications)
    transport.PostAndAsyncReply(AwaitShutdown) |> Async.RunSynchronously
    0

[<EntryPoint>]
let main args =
    if args = [| "--project-targets" |] || args = [| "--restore-inputs" |] then
        try
            Microsoft.Build.Locator.MSBuildLocator.RegisterDefaults() |> ignore
            if args[0] = "--restore-inputs" then ProjectTargets.restoreInputs()
            else ProjectTargets.run()
            0
        with ex ->
            Console.Error.WriteLine(ex.Message)
            1
    else startServer args
