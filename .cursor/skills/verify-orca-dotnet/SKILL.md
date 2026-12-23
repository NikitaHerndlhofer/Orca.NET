---
name: verify-orca-dotnet
description: Verify Orca.NET read-only readers, navigation, syntax, packaging and resource use after changes. Run before publishing the plugin or investigating a regression.
---

# Verify Orca.NET

## Launch

From the repository root run `npm run verify` with Git, Node 24, npm, the .NET 10 or 11 SDK and the Orca CLI available. Allow npm, NuGet and Playwright downloads. The command builds a disposable copy and drives the packaged readers in Chromium. No listening port, account, live workspace or plugin installation is needed. Look for the printed evidence path, passing test totals and exit code zero.

Use `npm run verify -- --portable` on a machine without Orca. This skips the Orca CLI checks. Use `npm run verify -- --stress` to include both benchmark scripts. Run performance checks one at a time. The ordinary checks use separate directories, browsers and fixture workspaces and can run concurrently.

## Doctor

Run `npm run verify -- --doctor` to check the current checkout, tool versions, manifest versions and existing local package. Add `--portable` without the Orca CLI. Doctor does not rebuild files or detect a stale bundle. The full command compares generated assets byte for byte.

## Drive

Read the [feature map](features/README.md). For focused runs in the checkout, run `npm ci`, `npm run setup:server`, `npm run build` and `npx playwright-core install chromium --only-shell` once. These commands regenerate files locally. Use the clean verification command first if preserving unreconciled outputs matters.

Use `node --test tests/navigation.test.mjs` for a quick drive. Wait for the read-only C# test to pass. It loads the sample solution, chooses a concrete implementation and checks which file opened. For screenshots, set `ORCA_VERIFY_DIR` to an existing absolute directory before the focused run.

## Evidence

Keep `run.log`, `tests.log` and screenshots from the printed `.orca/verify/run-*` directory. Stress runs also write `startup.jsonl` and `solution.jsonl`. Record the commit, working changes, host and exit code. Check the expected file, selection or rendered text. A screenshot alone cannot prove a jump or compiler shutdown.

The tests use real packaged code, a local Roslyn process and synthetic project data. Chromium stands in for the Orca frame. The host bridge records requests instead of opening native tabs. The cold-start test delays the bridge intentionally. The idle test uses a simulated clock and server. Report native host integration separately. Do not install or enable a plugin in a running session for these checks.

## Cleanup

The verifier removes its temporary build in a finally block. The tests close their own browsers and worker processes and remove temporary workspaces. Confirm the evidence directory still contains the logs after exit. Preserve evidence on failure. Leave shared tool caches and other Orca sessions alone.

## Helpers

`npm run verify` invokes `node scripts/verify.mjs`. The npm script forwards flags after `--`. Use the focused commands in the map to reproduce one failure.
