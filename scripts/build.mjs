import { contributions } from './review-grammars.mjs'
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
    entryPoints: ['src/editor/main.js'],
    alias: {'@codincod/codemirror-lang-csharp':'./src/editor/languages.js'},
    outfile: 'editor/languages.js', format: 'esm', minify: true,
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
  'editor/languages.js',
  'worker.mjs',
  'server/dotnet-tools.json',
  'README.md',
  'LICENSE',
  'syntaxes',
  'licenses',
  'THIRD_PARTY_NOTICES.md',
  'docs/gallery',
  'docs/navigation.gif',
  'docs/peek-references.png',
  'docs/quick-open.png',
])
  await cp(name, path.join(out, name), { recursive: true })
const manifest = JSON.parse(await readFile('orca-plugin.json','utf8'))
const startup = await readFile('src/editor/first-screen.js','utf8')
let template = await readFile('editor/template.html','utf8')
template = template.replace('<script src="./first-screen.js"></script>', () => '<script>'+startup+'</script>')
for (const [link, href] of template.matchAll(/<link rel="stylesheet" href="([^"]+)"\s*\/?>/g)) {
  const css = await readFile(path.join('editor',href),'utf8')
  template = template.replace(link, () => '<style>'+css+'</style>')
}
for (const editor of manifest.contributes.customEditors) {
  const language = editor.id.split('-')[0]
  const html = language === 'csharp' ? template : template.replace('data-language="cs"', 'data-language="'+language+'"')
    .replaceAll('C#',editor.title).replace('./bundle.js','./languages.js')
  await writeFile(editor.entry,html)
  await writeFile(path.join(out,editor.entry),html)
}
if (JSON.stringify(manifest.contributes.syntaxes.slice(1)) !== JSON.stringify(contributions))
  throw Error('Update the grammar entries in orca-plugin.json')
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
