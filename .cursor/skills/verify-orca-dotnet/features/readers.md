# Read and highlight code

## Sub-features

Read C#, F#, Visual Basic, Razor and XAML without modifying source. Check TextMate grammars separately from the custom readers.

## How to get to it (user POV)

Open a local file and select its language view. Switch between a narrow dark window and a wide light window.

## Driving it with Playwright and Node

Run `node --test tests/surfaces.test.mjs tests/syntax.test.mjs`. Inspect the 360 px and 1280 px screenshots. The keyword or tag has a distinct foreground, the toolbar fits, and typing x leaves both the visible text and saved file unchanged.

## Gotchas

A long source line can scroll inside the reader. The page itself should not overflow. A grammar test alone says nothing about the mounted editor.
