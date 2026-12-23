# Search and open files

## Sub-features

Quick Open, symbol search, ranking, pagination and workspace isolation.

## How to get to it (user POV)

Use Cmd+P or the Quick Open button. Search for a filename or prefix a symbol with #.

## Driving it with Playwright and Node

Run `node --test tests/search.test.mjs tests/surfaces.test.mjs tests/navigation.test.mjs tests/workspace-boundary.test.mjs`. Search for MissingFixture, then Ledger.vb. Escape must open nothing. Repeat and press Enter to open Ledger.vb once. Check symbols.png for the IGreeting.Greet result after searching for #Greet.

## Gotchas

An expired search, a changed workspace or an escaping symlink must never open a tab. Filesystem notifications are asynchronous.
