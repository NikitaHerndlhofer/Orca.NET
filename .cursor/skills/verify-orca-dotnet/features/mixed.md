# Follow mixed-language source

## Sub-features

Blazor component parameters, nested XAML binding contexts, F# declarations, Visual Basic calls and C# interface candidates.

## How to get to it (user POV)

Cmd+click Card and Title in Page.razor. Follow Caption in Panel.xaml. In Client.vb, use Cmd+B on doubleIt.

## Driving it with Playwright and Node

Run `node --test tests/mixed.test.mjs`. Confirm Card.razor opens with Title selected, Caption reaches PanelViewModel.cs and Shift+F12 from Logic.fs includes Client.vb. The C# contract journey must include matching F# and VB members and exclude the unrelated member.

## Gotchas

The markup and source readers use saved files and require document identity. The contract journey needs a restored C# project. The early click journey holds the script until the user clicks the first screen.
