# Orca.NET

![Verify Orca.NET](https://github.com/NikitaHerndlhofer/Orca.NET/actions/workflows/verify.yml/badge.svg?branch=main)


[Latest release](https://github.com/NikitaHerndlhofer/Orca.NET/releases/latest) · [Shortcuts](#keyboard-shortcuts) · [Language support](#language-support) · [MIT license](LICENSE)

**Follow a method call across your .NET solution without leaving [Orca Desktop](https://orca.dev).** Preview implementations, jump to declarations, and find callers in read-only views for C#, Razor, F#, Visual Basic, and XAML.

![Orca.NET demo. Cmd-click Greet in Caller.cs, preview two implementations, open Welcome.Greet, follow a reference back to the caller, and search for #Greet.](docs/navigation.gif)

<details>
<summary>Follow the demo step by step with still images</summary>

1. Open [Caller.cs](tests/fixture/App/Caller.cs) in the sample [Greetings solution](tests/fixture/Greetings.slnx). Cmd-click `Greet` in `service.Greet("Orca")`. On Windows or Linux, Ctrl-click instead.
2. Press <kbd>↓</kbd> to preview `Welcome.Greet`, then <kbd>Enter</kbd> to open it in [Greetings.cs](tests/fixture/Core/Greetings.cs).
3. Press <kbd>Shift</kbd> + <kbd>F12</kbd> to find references. Select the entry in `Caller.cs` and press <kbd>Enter</kbd> to return.

![Peek References groups four results by file and previews the selected caller.](docs/peek-references.png)

4. Open Quick Open with <kbd>⌘</kbd> + <kbd>P</kbd> or <kbd>Ctrl</kbd> + <kbd>P</kbd>. Type `#Greet` to search for the symbol across the solution.

![Quick Open shows Greet on the interface and both implementing classes.](docs/quick-open.png)

</details>

## Install

Use Orca Desktop 1.4.285 or later and the .NET 10 or 11 SDK. Find [.NET Navigation in the Orca directory](https://orca.dev/plugins/nikitaherndlhofer/orca.net) or install [version 1.0.1](https://github.com/NikitaHerndlhofer/Orca.NET/releases/tag/v1.0.1) from GitHub.

```sh
orca plugin install NikitaHerndlhofer/Orca.NET@v1.0.1
```

Review the permissions and follow Orca’s approval prompt. Look for **.NET Navigation** in Settings → Plugins. Open a local file and choose its language view. Switch to **Source** to edit.

> [!IMPORTANT]
> Open only trusted workspaces. The plugin runs a worker under your account, opens files in Orca, and uses MSBuild to evaluate projects. The first C# semantic lookup builds a helper and requires NuGet access.

### Your first C# jump

Restore your project dependencies, then Cmd-click a method call. Roslyn loads on demand, so the first jump can take several seconds. Choose **Load Roslyn** to start it early. Reading a file only needs syntax highlighting, and the plugin releases inactive Roslyn sessions after two minutes.

## Keyboard shortcuts


| Action               | macOS         | Windows and Linux       |
| -------------------- | ------------- | ----------------------- |
| Follow a symbol      | ⌘ Click       | Ctrl + Click            |
| Go to declaration    | ⌘ B or F12    | Ctrl + B or F12         |
| Go to implementation | ⌥ ⌘ B         | Ctrl + Alt + B          |
| Find references      | ⇧ F12 or ⌥ F7 | Shift + F12 or Alt + F7 |
| Peek declaration     | ⌥ F12         | Alt + F12               |
| File outline         | ⇧ ⌘ O         | Ctrl + Shift + O        |
| Quick Open           | ⌘ P           | Ctrl + P                |


In C#, a modified click looks for implementations first and falls back to the declaration. Hold **Shift** as well to go straight to the declaration. In the other readers, a modified click follows the declaration.

Right-click a symbol for the navigation menu. When multiple matches appear, use the arrow keys to preview them, **Enter** to open one, or **Escape** to dismiss the list.

## Language support


| View                 | What you can follow                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------- |
| **C#**               | Roslyn definitions, implementations, references, and solution symbols                         |
| **Razor and Blazor** | Component tags to `.razor` files and parameters to properties in the component or code-behind |
| **F#**               | Type, module, function, and member declarations in `.fs`, `.fsi`, and `.fsx` files            |
| **Visual Basic**     | Case-insensitive lookup of classes, modules, procedures, and properties                       |
| **XAML and AXAML**   | Typed bindings through `x:DataType` and event handlers in code-behind                         |


Quick Open searches filenames and paths. Prefix a query with `#` to search solution symbols in C# or declarations in the current file in the other readers.

**Cross-language matches are candidates.** Roslyn identifies the C# interface at a call site. Orca.NET then looks for matching F# interface blocks and Visual Basic `Implements` clauses. Check the preview when names overlap.

<details class="orca-details">
<summary>Highlighting and navigation limits</summary>

Standalone C# files and scripts support syntax highlighting. Source highlighting also covers `.cake`, MSBuild projects, props and targets, solutions and filters, resources, XML configuration, and EditorConfig.

The other readers search saved files in the local workspace and need Orca to supply document identity. They do not run separate language servers or evaluate conditional compilation. Overloads, namespaces, generated components, and runtime bindings can be ambiguous. The first broad search can read many files. Narrow your query if it exceeds 500 source matches.

</details>

## Framework navigation

Orca.NET uses your existing .NET 10 or 11 SDK. The plugin prepares its pinned dependencies in a private cache on the first semantic lookup. No global tools, IDE extensions, or manual restore commands are needed for the plugin. Your project still needs its own dependencies. Basic syntax highlighting and source-based navigation work without launching .NET.

Cmd-click a framework symbol to inspect the installed runtime’s decompiled type or member. The runtime version appears in the title and can differ from the project target. Metadata is the fallback. Use the explicit implementation command to search for implementations in your project.

![Decompiled Console.WriteLine overload in the read-only reader](docs/gallery/framework.png)

Use `orca plugin logs nikitaherndlhofer.dotnet-navigation` for a catalog installation. For a development install use the key shown by `orca plugin list`. The navigation logs include timing, result counts, and error categories.

## Performance and development

[Reader startup measurements](docs/reader-startup.md) · [6,003-file benchmark](docs/navigation-performance.md) · [Verification guide](.cursor/skills/verify-orca-dotnet/SKILL.md)

<details class="orca-details">
<summary>Build and install from source</summary>

Install Node.js 20 or later in addition to the prerequisites above. Run these commands from the repository root on the machine where you use Orca.

```sh
npm ci
npm run build
npx playwright-core install chromium --only-shell
npm test
orca plugin check ./dist/csharp
orca plugin install ./dist/csharp
```

Rebuild after changing SDK major versions.

</details>

<details class="orca-details">
<summary>Verify a checkout</summary>

Run `npm run verify` with Node, npm, Git, the .NET SDK, and the Orca CLI. The command builds a disposable copy, checks the shipped files for drift, validates both packages, and runs the browser and worker tests. It leaves logs and screenshots in `.orca/verify/run-*`.

The tests use fictional workspaces and a simulated Orca host. They do not install or enable the plugin. Use `npm run verify -- --portable` without Orca Desktop. Add `--stress` to measure startup and exercise the large solution.

</details>

## License and credits

Orca.NET is a community plugin distributed under the [MIT license](LICENSE). It builds on [gabisonia/orca-csharp](https://github.com/gabisonia/orca-csharp/tree/7b5c888d308263a0933e4e37ba1863448098e8e2) and [gaoshang212/orca-csharp](https://github.com/gaoshang212/orca-csharp/tree/fef2711704172796084f8654569a354e48c45a4a).

[Syntax license](licenses/gaoshang212-LICENSE.txt) · [Grammar notices](THIRD_PARTY_NOTICES.md) · [Dependency notices](THIRD-PARTY-NOTICES.txt)