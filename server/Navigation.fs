module Orca.CSharp.Navigation

open System
open System.Runtime.CompilerServices
open Microsoft.CodeAnalysis
open Microsoft.CodeAnalysis.Diagnostics
open Microsoft.CodeAnalysis.FindSymbols
open Ionide.LanguageServerProtocol.Types
open CSharpLanguageServer.Lsp.Workspace
open CSharpLanguageServer.Lsp.WorkspaceFolder
open CSharpLanguageServer.Runtime.RequestScheduling
open CSharpLanguageServer.Types

// Roslyn's symbol index cannot serialize unresolved analyzer references.
// Keep working analyzers and generators, and never change the user's project.
let private snapshots = ConditionalWeakTable<Solution,Solution>()
let searchable (solution: Solution) =
    snapshots.GetValue(solution, fun original ->
        let mutable result = original
        let mutable missing = 0
        for project in original.Projects do
            for reference in project.AnalyzerReferences do
                if reference :? UnresolvedAnalyzerReference then
                    result <- result.GetProject(project.Id).RemoveAnalyzerReference(reference).Solution
                    missing <- missing + 1
        if missing > 0 then Console.Error.WriteLine($"orca-nav missing-analyzers {missing}")
        result)

let rebind (solution: Solution) (project: Project) (symbol: ISymbol) (uri: string) (pos: Position) ct = async {
    let clean = searchable solution
    if obj.ReferenceEquals(solution,clean) then return symbol
    else
        let doc = clean.GetDocumentIdsWithFilePath(Uri(uri).LocalPath)
                  |> Seq.tryFind (fun id -> id.ProjectId = project.Id)
        match doc with
        | None -> return symbol
        | Some id ->
            let document = clean.GetDocument(id)
            let! text = document.GetTextAsync(ct) |> Async.AwaitTask
            let point = text.Lines[int pos.Line].Start + int pos.Character
            let! resolved = SymbolFinder.FindSymbolAtPositionAsync(document,point,ct) |> Async.AwaitTask
            return if isNull resolved then symbol else resolved
}

let references (context: RequestContext) (p: ReferenceParams) = async {
    let! folder, loaded = context.LoadWorkspaceFolder(p.TextDocument.Uri)
    let! ct = Async.CancellationToken
    let rows = ResizeArray<Location>()
    let add (loc: Microsoft.CodeAnalysis.Location) =
        if loc.IsInSource && not (isNull loc.SourceTree) && IO.Path.IsPathFullyQualified(loc.SourceTree.FilePath) then
            let span = loc.GetLineSpan()
            let point (p: Text.LinePosition) = { Line = uint32 p.Line; Character = uint32 p.Character }
            rows.Add { Uri = Uri(span.Path).AbsoluteUri
                       Range = { Start = point span.StartLinePosition; End = point span.EndLinePosition } }
    match folder, loaded with
    | Some wf, Some solution ->
        let! resolved = workspaceFolderDocumentSymbol AnyDocument p.TextDocument.Uri p.Position wf
        match resolved with
        | Some(symbol,project,_) ->
            let! symbol = rebind solution project symbol p.TextDocument.Uri p.Position ct
            let! groups = SymbolFinder.FindReferencesAsync(symbol, searchable solution, ct) |> Async.AwaitTask
            for group in groups do
                if p.Context.IncludeDeclaration then group.Definition.Locations |> Seq.iter add
                for item in group.Locations do add item.Location
        | None -> ()
    | _ -> ()
    return rows |> Seq.distinct |> Seq.toArray, LspWorkspaceUpdate.Empty
}
