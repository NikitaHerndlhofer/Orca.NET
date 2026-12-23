# Navigate a C# solution

## Sub-features

Implementations, definitions, previews, references, outline, keyboard selection and cancellation during startup.

## How to get to it (user POV)

Open App/Caller.cs in the Greetings solution. Select Load Roslyn and Cmd+click Greet. Use Ctrl on other platforms.

## Driving it with Playwright and Node

Run `node --test tests/navigation.test.mjs tests/language.test.mjs tests/cold.test.mjs`. Use ArrowDown and Enter on the two implementation choices. Confirm Core/Greetings.cs opens. Cmd+B opens Core/IGreeting.cs. Alt+F12 previews Greet. Cmd+Shift+O selects Run after filtering. Compare the preview with implementations.png.

## Gotchas

During a cold connection, move the caret away before the first reply. The old request must open nothing. Repeat the jump and confirm Target.cs opens. The cold test controls the delay.
