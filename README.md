# Orca.NET

Orca.NET is a community plugin for [Orca Desktop](https://orca.dev). Follow C# code across projects, find implementations and references, and read .NET files with syntax highlighting.

![Peek References showing the four uses of Greet in a sample solution](docs/peek-references.png)

## Getting started

Use Orca Desktop 1.4.285 or later and the .NET 10 or 11 SDK. With Orca running, install from GitHub.

```sh
orca plugin install NikitaHerndlhofer/Orca.NET
```

Review the permissions and follow the approval prompt. The plugin appears as **C# Navigation**. Its read-only view uses a trusted worker to open destination tabs and run Roslyn. The first run builds the helper and needs NuGet access. MSBuild evaluates projects under your account. Open only trusted workspaces.

Open a local `.cs` file and select **C#**. The breadcrumb shows the detected project and file. Use **Connect this file** if Orca cannot identify the file automatically. Switch to **Source** for editing.

## Navigation

| Action | macOS |
| --- | --- |
| Open implementation, falling back to declaration | ⌘ Click |
| Go to declaration | ⌘ B, F12 or ⇧ ⌘ Click |
| Go to implementation | ⌥ ⌘ B, ⌘ F12 or ⌥ ⌘ Click |
| Find references | ⌥ F7 or ⇧ F12 |
| Peek declaration | ⌥ F12 |
| File outline | ⇧ ⌘ O |
| Quick Open | ⌘ P |

Use Ctrl for Command and Alt for Option on Windows or Linux. Right-click for the navigation menu. When multiple implementations match, use the arrows to preview, Enter to open, or Escape to dismiss. Quick Open searches filenames and paths. Prefix a query with `#` for solution symbols.

Roslyn supplies semantic colors and navigation for project-backed C# files. Restore project dependencies first. Standalone .cs and .csx files have syntax highlighting. Source highlighting also covers .cake, Razor and CSHTML, XAML and AXAML, MSBuild project files, props and targets, solutions and filters, resources, XML configuration and EditorConfig. Razor support is lexical only.

![Quick Open searching for Greet in the sample solution](docs/quick-open.png)

See the [performance measurements](docs/navigation-performance.md) for the 6,003-file benchmark.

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
