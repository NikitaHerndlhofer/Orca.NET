# Check startup and idle behavior

## Sub-features

Passive reading, retry after cancellation, idle shutdown and navigation through a large solution.

## How to get to it (user POV)

Open a file without choosing Load Roslyn. Then request a semantic jump, leave the reader idle and request another jump.

## Driving it with Playwright and Node

Run `node --test tests/resources.test.mjs tests/host-cache.test.mjs` for lifecycle checks. Run `npm run verify -- --stress` to record startup and solution results. Require zero errors and the correct destination selection. Inspect both the first frame and full reader timings.

## Gotchas

The resource test controls time and tracks child process launches. It does not measure total system memory. One stress pass is a correctness smoke test. For a speed claim, alternate builds as described in docs/reader-startup.md and docs/navigation-performance.md.
