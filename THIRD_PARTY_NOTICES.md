# Third-party notices

## C# TextMate grammar

`syntaxes/csharp.tmLanguage.json` is the unmodified JSON grammar distributed by
[VS Code](https://github.com/microsoft/vscode/tree/af600487b1e94374d9f48f57cbf2cad24656b07f/extensions/csharp).
Its embedded upstream version is
[dotnet/csharp-tmLanguage c2719309e91d2e26be21fce0ecaaca86c7b48ce4](https://github.com/dotnet/csharp-tmLanguage/commit/c2719309e91d2e26be21fce0ecaaca86c7b48ce4).

SHA-256: `152d4586a2ddf5184216928a99d1e17620aebcce13f5fd96735f43218fbd1c1c`.

Copyright (c) 2016 .NET Foundation. MIT license:
[licenses/csharp-tmLanguage-LICENSE.txt](licenses/csharp-tmLanguage-LICENSE.txt).

## Language configuration

`syntaxes/language-configuration.json` adapts the comments and pairs from
[VS Code's C# configuration](https://github.com/microsoft/vscode/blob/af600487b1e94374d9f48f57cbf2cad24656b07f/extensions/csharp/language-configuration.json).
Pairs are represented as objects for Orca. Unsupported VS Code configuration fields
are omitted; no VS Code extension executable or Roslyn/debugger binary is bundled.

Copyright (c) 2015 - present Microsoft Corporation. MIT license:
[licenses/vscode-LICENSE.txt](licenses/vscode-LICENSE.txt).
