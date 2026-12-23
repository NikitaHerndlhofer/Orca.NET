# Reader startup

The C# reader displays the first screen with a small lexical highlighter while the full parser loads. A modifier click during that interval carries through to the full view. Opening the file alone no longer starts Roslyn. That saves background compilation at the cost of waiting on the first semantic lookup. Select **Load Roslyn** to start it early.

## Measurements

The table shows medians and ranges for ten alternating runs on an Apple M1 Max. The input was a C# class with 4,000 methods. [Raw results](reader-startup.jsonl)

| Metric | 0.22.0 | 0.23.0 |
| --- | ---: | ---: |
| First animation frame with colored source, ms | 67.75 [65.70 to 101.80] | 17.45 [16.70 to 18.90] |
| Full reader with syntax colors, ms | 63.25 [61.40 to 96.10] | 54.95 [54.20 to 57.30] |
| Browser automation round trip to full syntax, ms | 81.99 [78.28 to 119.76] | 72.97 [70.43 to 78.33] |
| Renderer main thread CPU time, ms | 62.28 [60.66 to 77.14] | 58.42 [57.34 to 60.41] |
| Used JavaScript heap, MiB | 5.51 [4.55 to 5.60] | 4.97 [4.96 to 5.04] |

The first frame measures a rendering opportunity, not monitor presentation. It checks that the keyword has a different computed color from the surrounding code and is still in the document. Full reader readiness checks the same keyword in CodeMirror. The automation round trip also includes Playwright scheduling. It is the closest comparison to the original 80 ms observation.

The test runs the packaged HTML and JavaScript in Chromium with the source already available and a simulated Orca document API. It excludes Orca tab creation, disk reads, project loading and compiler processes. CPU time uses Chromium's thread clock. Heap is a snapshot of JavaScript memory, not total resident memory. The machine ran unrelated jobs during measurement.

## Reproduce

Build the plugin. Pass the saved 0.22.0 package and the new build to compare them. Omit the paths to measure the current build alone.

```sh
ROUNDS=10 node scripts/bench-open.mjs .orca/next/before dist/csharp
node --test tests/resources.test.mjs
node scripts/bench.mjs dist/csharp
```

The separate resource test checks child process launches during passive open. It uses a simulated clock and server to verify idle shutdown and reconnection. The navigation benchmark starts the real compiler explicitly.
