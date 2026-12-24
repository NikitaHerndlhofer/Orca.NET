import { createHash } from 'node:crypto'
import { access, readdir, realpath, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileHint } from '../file-hint.mjs'
import { dotnet, run } from './dotnet.mjs'
import { helperDirectory } from './helpers.mjs'

export { dotnet, run }
const ignored = new Set(['.git', '.vs', '.idea', '.orca', 'bin', 'obj', 'node_modules', 'packages'])

export function inside(root, file) {
  const rel = path.relative(root, file)
  return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel)
}

export async function resolveFile(root, relative, extension) {
  if (typeof relative !== 'string' || path.isAbsolute(relative) || !extension.test(relative))
    throw Error('Choose a workspace file.')
  const file = await realpath(path.resolve(root, relative))
  if (!inside(root, file) || !(await stat(file)).isFile()) throw Error('Choose a file inside this workspace.')
  return file
}

export async function indexWorkspace(root, includeSources = true) {
  const paths = [],
    files = [],
    projects = [],
    solutions = []
  async function visit(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name)
      if (entry.isDirectory() && !ignored.has(entry.name)) await visit(file)
      else if (entry.isFile()) {
        const rel = path.relative(root, file)
        if (includeSources) paths.push(rel)
        if (includeSources && /\.csx?$/i.test(file)) files.push(rel)
        else if (/\.csproj$/i.test(file)) projects.push(rel)
        else if (/\.slnx?$/i.test(file)) solutions.push(rel)
      }
    }
  }
  await visit(root)
  return { paths: paths.sort(), files: files.sort(), projects: projects.sort(), solutions: solutions.sort() }
}

export async function candidates(root, index, input, suggested = []) {
  const query = String(input.query || '').toLowerCase()
  const paths = [...new Set([...suggested, ...index.files])].filter((rel) => rel.toLowerCase().includes(query))
  if (!input.hash) return paths.slice(0, 100).map((path) => ({ path, matches: false }))

  async function check(rel) {
    index.sizes ??= new Map()
    if (!index.sizes.has(rel))
      index.sizes.set(rel, stat(path.join(root, rel)).then((info) => info.size, () => null))
    const size = await index.sizes.get(rel)
    if (size >= input.bytes && size <= input.bytes + input.lines + 3) {
      const file = await resolveFile(root, rel, /\.csx?$/i).catch(() => null)
      if (file) {
        const text = await readFile(file, 'utf8').catch(() => undefined)
        if (text !== undefined) return { path: rel, matches: fileHint(text).hash === input.hash }
      }
    }
    return { path: rel, matches: false }
  }
  const matching = [], others = []
  // Keep the suggestion order while overlapping filesystem reads in large folders.
  for (let offset = 0; offset < paths.length && matching.length < 100; offset += 32) {
    const batch = await Promise.all(paths.slice(offset, offset + 32).map(check))
    for (const row of batch) {
      const group = row.matches ? matching : others
      if (group.length < 100) group.push(row)
    }
  }
  return [...matching, ...others].slice(0, 100)
}

const packageDirectories = new Map()

export async function roslynHostArgs(toolDir, signal) {
  signal?.throwIfAborted()
  const helpers = await helperDirectory(toolDir)
  signal?.throwIfAborted()
  const deps = path.join(helpers,'CSharpLanguageServer.deps.json')
  if (await access(deps).then(()=>true, error=>{ if (error.code!=='ENOENT') throw error; return false }))
    return ['exec','--depsfile',deps,'--runtimeconfig',path.join(helpers,'Orca.Roslyn.runtimeconfig.json'),path.join(helpers,'Orca.Roslyn.dll')]
  // Compatibility for precompiled packages built before the private runtime layout.
  const manifest = JSON.parse(await readFile(path.join(toolDir, 'dotnet-tools.json'), 'utf8'))
  signal?.throwIfAborted()
  const cli = dotnet()
  // NuGet config can reference arbitrary environment variables. Avoid retaining their values.
  const key = createHash('sha256').update(JSON.stringify([path.resolve(toolDir), cli, process.env])).digest('hex')
  let cache = packageDirectories.get(key)
  if (!cache) {
    const { stdout } = await run(
      cli,
      ['nuget', 'locals', 'global-packages', '--list', '--force-english-output'],
      { cwd: toolDir, signal },
    )
    cache = stdout.match(/^global-packages:[ \t]*(.*)$/m)?.[1].trim()
    if (!cache) throw Error('Could not locate the .NET global packages folder.')
  }
  const runtime = path.join(
    cache,
    'csharp-ls',
    manifest.tools['csharp-ls'].version,
    'tools',
    'net10.0',
    'any',
    'CSharpLanguageServer',
  )
  await access(runtime + '.deps.json').catch(() => {
    packageDirectories.delete(key)
    throw Error('Run dotnet tool restore to install csharp-ls.')
  })
  signal?.throwIfAborted()
  packageDirectories.set(key, cache)
  return [
    'exec',
    '--depsfile',
    runtime + '.deps.json',
    '--runtimeconfig',
    path.join(helpers, 'Orca.Roslyn.runtimeconfig.json'),
    path.join(helpers, 'Orca.Roslyn.dll'),
  ]
}

export async function findProjectTarget(root, index, relative, { toolDir, project, target, signal }) {
  const proximity = (project) => {
    const dir = path.dirname(project)
    return inside(dir, relative) ? dir.length : -1
  }
  const projects = project ? [project] : [...index.projects].sort((a, b) => proximity(b) - proximity(a))
  return projectQuery(root, toolDir, '--project-targets',
    { file: relative, projects, solutions: index.solutions, preferred: target }, signal)
}

export function restoreInputs(root, target, toolDir) {
  return projectQuery(root, toolDir, '--restore-inputs', target)
}

async function projectQuery(root, toolDir, command, input, signal) {
  const host = await roslynHostArgs(toolDir, signal)
  const lookup = run(dotnet(), [...host, command], { cwd: root, signal, windowsHide: true })
  lookup.child.stdin.on('error', () => {})
  lookup.child.stdin.end(JSON.stringify(input))
  const { stdout } = await lookup
  return JSON.parse(stdout)
}
