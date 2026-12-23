import { spawnSync } from 'node:child_process'
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = fileURLToPath(new URL('../', import.meta.url))
const args = new Set(process.argv.slice(2))
for (const flag of args) {
  if (!['--portable', '--stress', '--doctor'].includes(flag)) throw Error('Unknown option ' + flag)
}
const portable = args.has('--portable')
const doctor = args.has('--doctor')
const orca = process.env.ORCA_CLI_COMMAND || (process.platform === 'linux' ? 'orca-ide' : 'orca')
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
let proof
function run(command, argv, cwd = repo, filename) {
  console.log('$', command, ...argv)
  const result = spawnSync(command, argv, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    env: proof ? { ...process.env, ORCA_VERIFY_DIR: proof } : process.env,
  })
  const output = (result.stdout || '') + (result.stderr || '')
  if (proof) {
    appendFileSync(
      path.join(proof, 'run.log'),
      ['$', command, ...argv].join(' ') + '\n' + output + '\nExit ' + result.status + '\n',
    )
    if (filename) writeFileSync(path.join(proof, filename), result.stdout || '')
  }
  process.stdout.write(output)
  if (result.error) throw result.error
  if (result.status !== 0) throw Error(command + ' failed with ' + (result.signal || result.status))
}
const json = (file) => JSON.parse(readFileSync(path.join(repo, file), 'utf8'))
const manifest = json('orca-plugin.json')
const pkg = json('package.json')
if ([pkg.version, json('package-lock.json').version].some((v) => v !== manifest.version))
  throw Error('Plugin and npm versions differ')
console.log(manifest.name, manifest.version, process.platform, process.arch, process.version)
run('git', ['rev-parse', 'HEAD'])
run('dotnet', ['--version'])
run(npm, ['--version'])
if (!portable) run(orca, ['--version'])
if (doctor) {
  if (!existsSync(path.join(repo, 'dist/csharp/worker.mjs')))
    throw Error('No local package. Run npm run build to use focused tests.')
  if (!portable) run(orca, ['plugin', 'check', 'dist/csharp'])
  process.exit(0)
}

const evidenceRoot = path.join(repo, '.orca', 'verify')
mkdirSync(evidenceRoot, { recursive: true })
proof = mkdtempSync(path.join(evidenceRoot, 'run-'))
console.log('Evidence', proof)
const scratch = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'orca-dotnet-verify-')))
try {
  // Copy working files, including new tests, without reusing ignored binaries or modifying the checkout.
  const inputs = [
    'package.json',
    'package-lock.json',
    'orca-plugin.json',
    'README.md',
    'LICENSE',
    'THIRD_PARTY_NOTICES.md',
    'editor',
    'examples',
    'licenses',
    'scripts',
    'server',
    'src',
    'syntaxes',
    'tests',
    'docs',
  ]
  for (const name of inputs) {
    cpSync(path.join(repo, name), path.join(scratch, name), {
      recursive: true,
      filter: (file) => !['bin', 'obj', 'node_modules', '.DS_Store'].includes(path.basename(file)),
    })
  }
  run(npm, ['ci', '--no-fund', '--no-audit'], scratch)
  run(npm, ['run', 'setup:server'], scratch)
  run(npm, ['run', 'build'], scratch)
  const artifacts = [
    manifest.main,
    'THIRD-PARTY-NOTICES.txt',
    'editor/bundle.js',
    'editor/languages.js',
    ...manifest.contributes.customEditors.map((e) => e.entry),
    ...manifest.contributes.syntaxes.map((s) => s.path),
  ]
  const stale = artifacts.filter(
    (file) => !readFileSync(path.join(repo, file)).equals(readFileSync(path.join(scratch, 'dist/csharp', file))),
  )
  if (stale.length) throw Error('Run npm run build and review stale generated files: ' + stale.join(', '))
  if (!portable) {
    run(orca, ['plugin', 'check', '.'], repo)
    run(orca, ['plugin', 'check', 'dist/csharp'], scratch)
  }
  run(npm, ['exec', '--', 'playwright-core', 'install', 'chromium', '--only-shell'], scratch)
  run(npm, ['test'], scratch, 'tests.log')
  if (args.has('--stress')) {
    run(process.execPath, ['scripts/bench-open.mjs'], scratch, 'startup.jsonl')
    run(process.execPath, ['scripts/bench.mjs'], scratch, 'solution.jsonl')
  }
  console.log(
    'Verified clean build, packaged readers and generated files.',
    portable ? 'Orca CLI skipped.' : 'Orca CLI passed.',
  )
} finally {
  rmSync(scratch, { recursive: true, force: true })
  console.log('Evidence retained in', proof)
}
