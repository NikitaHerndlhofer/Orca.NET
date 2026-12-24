module Orca.CSharp.ExternalDefinition

open Microsoft.CodeAnalysis
open Ionide.LanguageServerProtocol.Types
open CSharpLanguageServer.Lsp.Workspace
open CSharpLanguageServer.Lsp.WorkspaceFolder
open CSharpLanguageServer.Runtime.RequestScheduling
open CSharpLanguageServer.Types

let private format =
    SymbolDisplayFormat(
        typeQualificationStyle = SymbolDisplayTypeQualificationStyle.NameAndContainingTypesAndNamespaces,
        genericsOptions = SymbolDisplayGenericsOptions.IncludeTypeParameters,
        kindOptions = SymbolDisplayKindOptions.IncludeTypeKeyword,
        memberOptions = (SymbolDisplayMemberOptions.IncludeAccessibility ||| SymbolDisplayMemberOptions.IncludeModifiers
                         ||| SymbolDisplayMemberOptions.IncludeParameters ||| SymbolDisplayMemberOptions.IncludeType),
        parameterOptions = (SymbolDisplayParameterOptions.IncludeType ||| SymbolDisplayParameterOptions.IncludeName
                            ||| SymbolDisplayParameterOptions.IncludeParamsRefOut ||| SymbolDisplayParameterOptions.IncludeDefaultValue),
        miscellaneousOptions = (SymbolDisplayMiscellaneousOptions.UseSpecialTypes ||| SymbolDisplayMiscellaneousOptions.EscapeKeywordIdentifiers))

type Document = { Title: string; Source: string; Range: Range }

let private metadata (symbol: ISymbol) =
    let symbol =
        match symbol with
        | :? IMethodSymbol as m when not (isNull m.ReducedFrom) -> m.ReducedFrom.OriginalDefinition :> ISymbol
        | _ -> symbol.OriginalDefinition
    let isType = symbol :? INamedTypeSymbol
    let prefix = if isType then "" else symbol.ContainingType.ToDisplayString(format) + "\n{\n    "
    let parts = symbol.ToDisplayParts(format)
    let line = if isType then 0u else 2u
    let mutable column = if isType then 0u else 4u
    let mutable range = None
    for part in parts do
        let text = part.ToString()
        if range.IsNone && SymbolEqualityComparer.Default.Equals(part.Symbol, symbol) then
            range <- Some { Start = { Line = line; Character = column }; End = { Line = line; Character = column + uint32 text.Length } }
        column <- column + uint32 text.Length
    { Title = symbol.ContainingAssembly.Identity.Name + " · Metadata"
      Source = prefix + (parts |> Seq.map string |> String.concat "") + (if isType then "" else ";\n}")
      Range = defaultArg range { Start = { Line = line; Character = 0u }; End = { Line = line; Character = column } } }

let private cached = System.Collections.Generic.Dictionary<string, Document>()
let private runtimeSource (input: ISymbol) (ct: System.Threading.CancellationToken) =
    let symbol =
        match input with
        | :? IMethodSymbol as m when not (isNull m.ReducedFrom) -> m.ReducedFrom.OriginalDefinition :> ISymbol
        | _ -> input.OriginalDefinition
    let owner = match symbol with :? INamedTypeSymbol as t -> t | _ -> symbol.ContainingType
    let assembly = symbol.ContainingAssembly.Identity
    let id = symbol.GetDocumentationCommentId()
    let runtime = System.Runtime.InteropServices.RuntimeEnvironment.GetRuntimeDirectory()
    if isNull owner || isNull id || assembly.PublicKeyToken.IsDefaultOrEmpty ||
       not (assembly.Name.StartsWith("System",System.StringComparison.Ordinal) || assembly.Name = "mscorlib" || assembly.Name = "netstandard") ||
       System.IO.Path.GetFileName(assembly.Name) <> assembly.Name then None
    else
        let key = assembly.ToString() + id
        match lock cached (fun () -> cached.TryGetValue(key)) with
        | true, doc -> Some doc
        | _ ->
            try
                let path = System.IO.Path.Combine(runtime, assembly.Name + ".dll")
                let actual = System.Reflection.AssemblyName.GetAssemblyName(path)
                if not (Seq.forall2 (=) assembly.PublicKeyToken (actual.GetPublicKeyToken())) then None
                else
                    let rec fullName (t: INamedTypeSymbol) =
                        if not (isNull t.ContainingType) then fullName t.ContainingType + "+" + t.MetadataName
                        elif t.ContainingNamespace.IsGlobalNamespace then t.MetadataName
                        else t.ContainingNamespace.ToDisplayString() + "." + t.MetadataName
                    let typeName = fullName owner
                    let core = typeof<obj>.Assembly
                    let binary = if isNull (core.GetType(typeName)) then path else core.Location
                    let settings = ICSharpCode.Decompiler.DecompilerSettings(ThrowOnAssemblyResolveErrors=false)
                    let reader = ICSharpCode.Decompiler.CSharp.CSharpDecompiler(binary,settings,CancellationToken=ct)
                    let context = ICSharpCode.Decompiler.TypeSystem.SimpleTypeResolveContext(reader.TypeSystem.MainModule)
                    let entity = ICSharpCode.Decompiler.Documentation.IdStringProvider.FindEntity(id,context)
                    if isNull entity then None
                    else
                        let source = reader.DecompileAsString([|entity.MetadataToken|]).Replace("\r\n","\n")
                        let name = if symbol.Name = ".ctor" || symbol.Name = ".cctor" then owner.Name else symbol.Name
                        let tree = Microsoft.CodeAnalysis.CSharp.CSharpSyntaxTree.ParseText(source, cancellationToken=ct)
                        let token = tree.GetRoot(ct).DescendantTokens() |> Seq.tryFind (fun t -> t.ValueText = name)
                        match token with
                        | None -> None
                        | Some token ->
                            let span = token.GetLocation().GetLineSpan()
                            let point (p: Text.LinePosition) = { Line = uint32 p.Line; Character = uint32 p.Character }
                            let title = typeName + " · Decompiled · .NET " + System.Environment.Version.ToString()
                            let doc = { Title = title; Source = source; Range = { Start = point span.StartLinePosition; End = point span.EndLinePosition } }
                            if source.Length <= 300000 then
                                lock cached (fun () ->
                                    if cached.Count >= 8 then cached.Clear()
                                    cached[key] <- doc)
                            Some doc
            with ex ->
                ct.ThrowIfCancellationRequested()
                System.Console.Error.WriteLine("orca-nav decompile-fallback " + ex.GetBaseException().GetType().Name)
                None

type Lookup = { TextDocument: TextDocumentIdentifier; Position: Position; MetadataOnly: bool option }

let handle (context: RequestContext) (p: Lookup) = async {
    let! folder, _ = context.LoadWorkspaceFolder(p.TextDocument.Uri)
    let! ct = Async.CancellationToken
    let! document = async {
        match folder with
        | None -> return None
        | Some wf ->
            let! resolved = workspaceFolderDocumentSymbol AnyDocument p.TextDocument.Uri p.Position wf
            match resolved with
            | None -> return None
            | Some(symbol, _, _) ->
                let symbol = match symbol with :? IAliasSymbol as alias -> alias.Target :> ISymbol | _ -> symbol
                match symbol.Locations |> Seq.tryFind (fun l -> l.IsInSource && not (isNull l.SourceTree)) with
                | Some _ when p.MetadataOnly = Some true -> return None
                | Some location ->
                    let span = location.GetLineSpan()
                    let point (p: Text.LinePosition) = { Line = uint32 p.Line; Character = uint32 p.Character }
                    let! source = location.SourceTree.GetTextAsync(ct) |> Async.AwaitTask
                    return Some { Title = System.IO.Path.GetFileName(span.Path); Source = source.ToString()
                                  Range = { Start = point span.StartLinePosition; End = point span.EndLinePosition } }
                | None when symbol.ContainingAssembly <> null
                            && (symbol :? INamedTypeSymbol || symbol.ContainingType <> null)
                            && (symbol.Locations |> Seq.exists (fun l -> l.IsInMetadata)) ->
                    return Some(runtimeSource symbol ct |> Option.defaultWith (fun () -> metadata symbol))
                | _ -> return None
    }
    return document, LspWorkspaceUpdate.Empty
}
