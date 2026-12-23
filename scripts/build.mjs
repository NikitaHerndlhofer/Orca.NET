import './review-grammars.mjs'
import { build } from 'esbuild'
import { csharpParser } from './csharp-parser.mjs'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { buildHelpers } from '../src/worker/helpers.mjs'

const shared = { bundle: true, metafile: true, legalComments: 'eof' }
const assets = [
  await build({
    ...shared,
    entryPoints: ['src/editor/main.js'],
    plugins: [csharpParser],
    outfile: 'editor/bundle.js',
    format: 'esm',
    minify: true,
  }),
  await build({
    ...shared,
    entryPoints: ['src/worker/main.mjs'],
    outfile: 'worker.mjs',
    platform: 'node',
    format: 'esm',
    banner: {
      js: "import {createRequire} from 'node:module'; const require=createRequire(import.meta.url);",
    },
  }),
]
const out = 'dist/csharp'
await mkdir(path.join(out, 'editor'), { recursive: true })
const artifacts = await mkdtemp(path.join(os.tmpdir(), 'orca-csharp-build-'))
try {
  await buildHelpers(path.resolve('server'), path.resolve(out, 'server'), artifacts)
} finally {
  await rm(artifacts, { recursive: true, force: true })
}
for (const name of [
  'orca-plugin.json',
  'editor/bundle.js',
  'worker.mjs',
  'server/dotnet-tools.json',
  'README.md',
  'LICENSE',
  'syntaxes',
  'licenses',
  'THIRD_PARTY_NOTICES.md',
  'docs/peek-references.png',
  'docs/quick-open.png',
])
  await cp(name, path.join(out, name), { recursive: true })
// Orca serves HTML frames from its own origin. Keep styles and the sidebar script
// in the entry document so both the isolated and sandboxed frame loaders can use them.
for (const dir of ['editor']) {
  await mkdir(path.join(out, dir), { recursive: true })
  const entry = path.join(out, dir, 'index.html')
  let html = await readFile(path.join(dir, 'template.html'), 'utf8')
  for (const [link, href] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"\s*\/?>/g)) {
    const css = await readFile(path.join(dir, href), 'utf8')
    html = html.replace(link, () => '<style>' + css + '</style>')
  }
  await writeFile(path.join(dir, 'index.html'), html)
  await writeFile(entry, html)
}
const packages = new Set(
  assets
    .flatMap((a) => Object.keys(a.metafile.inputs))
    .map((file) => file.match(/^((?:.*\/)?node_modules\/(?:@[^/]+\/)?[^/]+)/)?.[1])
    .filter(Boolean),
)
const notices = [
  await readFile('server/CSHARP-LS-LICENSE.txt', 'utf8'),
]
for (const pkg of [...packages].sort()) {
  const license = (await readdir(pkg)).find((f) => /^licen[cs]e(\.|$)/i.test(f))
  if (!license) throw Error('Missing license for ' + pkg)
  notices.push(pkg.replace('node_modules/', '') + '\n\n' + (await readFile(path.join(pkg, license), 'utf8')))
}
await writeFile('THIRD-PARTY-NOTICES.txt', notices.join('\n\n-----\n\n'))
await cp('THIRD-PARTY-NOTICES.txt', path.join(out, 'THIRD-PARTY-NOTICES.txt'))
