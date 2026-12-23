# C# navigation and highlighting

The largest improvement was opening a destination in an already loaded solution. Roslyn can identify the project directly. A separate process trace showed that this avoided both NuGet discovery and another MSBuild evaluation for the jump. The worker still checks MSBuild if the loaded solution cannot establish ownership.

## Results

Each cell shows the median in milliseconds and the minimum to maximum across five runs. Lower is better. [Raw measurements](navigation-performance.jsonl)

| Action | 0.21.0 | 0.22.0 | Median change |
| --- | ---: | ---: | ---: |
| First file, keyword color | 85 [80 to 88] | 83 [81 to 85] | -2.1% |
| First file, Roslyn method color | 6177 [5777 to 6760] | 5724 [5626 to 6591] | -7.3% |
| First Cmd+click to both implementations | 1235 [1204 to 1749] | 1233 [1215 to 1266] | -0.1% |
| Second Cmd+click to both implementations | 49 [39 to 52] | 40 [38 to 52] | -18.9% |
| Destination, keyword color | 70 [63 to 81] | 68 [65 to 70] | -2.5% |
| Destination, Roslyn method color | 1310 [1157 to 1458] | 261 [242 to 292] | -80.1% |
| First jump to the last method | 277 [246 to 290] | 294 [208 to 341] | +6.1% |
| Repeated jumps to the last method | 200 [199 to 202] | 82 [82 to 85] | -58.8% |

Treat differences within the observed variation as inconclusive. Initial Roslyn loading and the first search for implementations still take seconds. Repeated scrolling benefits from reducing the delay before requesting colors from 160 ms to 32 ms. The first scroll includes additional Roslyn work after opening the destination.

## Reproduce

Run from the repository root with built plugin directories and restored .NET tools. Replace the first directory with the saved 0.21.0 package if needed.

```sh
ROUNDS=5 node scripts/bench.mjs .orca/perf/before dist/csharp
TRACE=1 node scripts/bench.mjs dist/csharp
```

The script creates two projects with 6,003 C# files, including a caller with 4,000 extra methods. It alternates packages. Each sample uses a fresh worker module, Roslyn session and browser context. The browser process and OS caches remain warm. The Mac ran other workloads during measurement. The trace is separate from the comparison.

Playwright drives the packaged reader in Chromium with a local stand-in for Orca's tab and document APIs. The worker and Roslyn engine are real. File timings start when the page navigates with its source ready. They exclude native tab creation and reading the source from disk. The script checks colors, both implementation choices, the opened path and selected identifier. It scrolls to the last method and back four times. The repeated metric is the median of the last three downward scrolls. A failed assertion or request fails the run.

Measured on Apple M1 Max with Node 24.21.0, .NET SDK 11.0.101 and Playwright 1.65.2. These measurements cover C# projects with document identity. They do not measure standalone TextMate grammars, older Orca hosts without file identity, or solutions with hundreds of projects.
