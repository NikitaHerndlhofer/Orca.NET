# Orca.NET

Orca.NET is a community plugin for [Orca Desktop](https://orca.dev). Follow C# code across projects and navigate Razor, F#, Visual Basic and XAML in read-only views.

![Peek References showing the four uses of Greet in a sample solution](docs/peek-references.png)

## Getting started

Use Orca Desktop 1.4.285 or later and the .NET 10 or 11 SDK. With Orca running, install [Orca.NET 1.0.0](https://github.com/NikitaHerndlhofer/Orca.NET/releases/tag/v1.0.0) from GitHub.

```sh
orca plugin install NikitaHerndlhofer/Orca.NET@v1.0.0
```

Review the permissions and follow the approval prompt. The plugin appears as **.NET Navigation**. Its read-only view uses a trusted worker to open destination tabs and run Roslyn. The first run builds the helper and needs NuGet access. MSBuild evaluates projects under your account. Open only trusted workspaces.

Open a local file and choose its language view. Switch to **Source** for editing. The reader highlights code without starting a compiler. For C#, use a navigation command or select **Load Roslyn** to load the project and enable semantic colors. This first lookup can take several seconds. Restore project dependencies first. The worker releases inactive Roslyn sessions after two minutes. Use another navigation command to reconnect.

## Navigation

| Action | macOS |
| --- | --- |
| Open implementation in C#, or declaration in other readers | ⌘ Click |
| Go to declaration | ⌘ B, F12 or ⇧ ⌘ Click |
| Go to implementation | ⌥ ⌘ B, ⌘ F12 or ⌥ ⌘ Click |
| Find references | ⌥ F7 or ⇧ F12 |
| Peek declaration | ⌥ F12 |
| File outline | ⇧ ⌘ O |
| Quick Open | ⌘ P |

Use Ctrl for Command and Alt for Option on Windows or Linux. Right-click for the navigation menu. When multiple implementations match, use the arrows to preview, Enter to open, or Escape to dismiss. Quick Open searches filenames and paths. Prefix a query with `#` for C# solution symbols or declarations in the current file in the other readers.

## Language support

| View | Navigation |
| --- | --- |
| C# | Roslyn definitions, implementations, references and solution symbols. Cmd+click falls back to a definition if there is no implementation. |
| Razor and Blazor | Follow a component tag to its `.razor` file or a parameter to a matching property in the component or code-behind. |
| F# | Follow common type, module, function and member declarations in `.fs`, `.fsi` and `.fsx` files. |
| Visual Basic | Find classes, modules, procedures and properties with case-insensitive lookup. |
| XAML and AXAML | Follow common bindings through `x:DataType` and jump to code-behind event handlers. |

C# uses the compiler to identify the interface at a call site. The plugin also looks for corresponding F# interface blocks and Visual Basic `Implements` clauses. Cross-language results are source candidates. Check the preview for ambiguous matches.

The other readers match saved source in the local workspace on demand. They need Orca to supply document identity. They do not run separate language servers, evaluate conditional compilation or resolve every overload, namespace, generated component or runtime binding. Large searches can read many files on the first lookup. Narrow the query if there are more than 500 source matches.

Standalone C# and scripts have syntax highlighting. Source highlighting also covers .cake, MSBuild project files, props and targets, solutions and filters, resources, XML configuration and EditorConfig.

![Quick Open searching for Greet in the sample solution](docs/quick-open.png)

See the [startup measurements](docs/reader-startup.md) and the [6,003-file navigation benchmark](docs/navigation-performance.md).

## Build from source

Install Node.js 20 or later in addition to the prerequisites above. Run these commands from the repository root on the machine where you use Orca.

```sh
npm ci
npm run setup:server
npm run build
npx playwright-core install chromium --only-shell
npm test
orca plugin check ./dist/csharp
orca plugin install ./dist/csharp
```

Rebuild after changing SDK major versions.

## License and credits

Based on [gabisonia/orca-csharp](https://github.com/gabisonia/orca-csharp/tree/7b5c888d308263a0933e4e37ba1863448098e8e2) and [gaoshang212/orca-csharp](https://github.com/gaoshang212/orca-csharp/tree/fef2711704172796084f8654569a354e48c45a4a). See [MIT license](LICENSE), [syntax license](licenses/gaoshang212-LICENSE.txt), [grammar notices](THIRD_PARTY_NOTICES.md) and [dependency notices](THIRD-PARTY-NOTICES.txt).

## Verification

Run `npm run verify` from a checkout with Node, npm, Git, the .NET SDK and the Orca CLI. It installs dependencies in a temporary directory, rebuilds the plugin, checks the shipped files for drift, validates both packages and runs the browser and worker tests. It leaves logs and screenshots in `.orca/verify/run-*`. The tests use fictional workspaces and a simulated Orca host. They do not install or enable the plugin.

Use `npm run verify -- --portable` without Orca Desktop. Add `--stress` for reader startup samples and the 6,003-file solution. See the [verification guide](.cursor/skills/verify-orca-dotnet/SKILL.md) for focused checks and evidence.
