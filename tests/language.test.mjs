import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, realpath, mkdtemp, writeFile, mkdir, symlink, cp, rm } from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import { Roslyn, createWorker } from '../dist/csharp/worker.mjs'
import {
  indexWorkspace,
  candidates,
  resolveFile,
  dotnet,
  run,
} from '../src/worker/workspace.mjs'

import { fileHint } from '../src/file-hint.mjs'

const fixture = fileURLToPath(new URL('./fixture/', import.meta.url))
const server = fileURLToPath(new URL('../dist/csharp/server/', import.meta.url))
async function temporary(t) {
  const dir = await realpath(await mkdtemp(path.join(os.tmpdir(), 'orca-csharp-')))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}
test('search preserves ambiguous matches and excludes generated files and escaping symlinks', async (t) => {
  const dir = await temporary(t)
  for (const name of ['One', 'Two', 'obj']) {
    await mkdir(path.join(dir, name))
    await writeFile(path.join(dir, name, 'Same.cs'), 'class A {}\r\n')
  }
  await symlink(path.join(fixture, 'Core/IGreeting.cs'), path.join(dir, 'Outside.cs'))
  const index = await indexWorkspace(dir)
  const rows = await candidates(dir, index, {
    ...fileHint('class A {}\n'),
    query: 'same',
  })
  assert.deepEqual(rows, [
    { path: 'One/Same.cs', matches: true },
    { path: 'Two/Same.cs', matches: true },
  ])
  await assert.rejects(resolveFile(dir, 'Outside.cs', /\.cs$/i))
})
test(
  'real Roslyn provides exact solution-wide navigation for Orca tabs',
  { timeout: 110000 },
  async (t) => {
    const root = await temporary(t)
    await cp(fixture, root, { recursive: true, filter: (f) => !['bin', 'obj'].includes(path.basename(f)) })
    await writeFile(
      path.join(root, 'Core/Readers.cs'),
      [
        'namespace First {',
        '  public interface IReader { string Read(int n); }',
        '  public abstract class Reader : IReader { public abstract string Read(int n); public string Read(string s) => s; }',
        '  public class Local : Reader { public override string Read(int n) => "local"; }',
        '}',
        'namespace Second {',
        '  public interface IReader { string Read(int n); }',
        '  public class Local : IReader { public string Read(int n) => "second"; }',
        '}',
      ].join('\n'),
    )
    await writeFile(
      path.join(root, 'App/Readers.cs'),
      [
        'using Alias = First;',
        'public class Remote : Alias.Local { public override string Read(int n) => "remote"; }',
        'public class Other : Alias.IReader { string Alias.IReader.Read(int n) => "explicit"; }',
        'public class Calls {',
        '  public string ViaBase(Alias.Reader r) => r.Read(1);',
        '  public string ViaInterface(Alias.IReader r) => r.Read(1);',
        '  public string ViaSecond(Second.IReader r) => r.Read(1);',
        '  public string Overload(Alias.Reader r) => r.Read("s");',
        '  public Alias.IReader Contract() => new Other();',
        '}',
        'public class Remap : Alias.Local, Alias.IReader { string Alias.IReader.Read(int n) => "remap"; public override string Read(int n) => "different slot"; }',
        'namespace Consumer { using ReaderContract = First.IReader; public class AliasUse { public ReaderContract Create() => new Other(); } }',
      ].join('\n'),
    )
    await run(dotnet(), ['restore', path.join(root, 'Greetings.slnx')], { cwd: root })
    const handlers = new Map(),
      posts = [],
      opened = []
    let runningServer
    const stop = createWorker(
      {
        log: () => {},
        panels: {
          handle: (name, fn) => handlers.set(name, fn),
          post: (event, data, options) => posts.push({ event, data, ...options }),
        },
        host: {
          call: async (name, params) => {
            if (name === 'workspace.readContext') return { workspaceId: 'local-test' }
            if (name === 'workspace.list')
              return { workspaces: [{ id: 'local-test', name: 'Fixture', path: root, hostId: 'local' }] }
            if (name === 'editor.open') {
              opened.push(params)
              return { opened: true }
            }
            throw Error(name)
          },
        },
      },
      server,
      (options) => (runningServer = new Roslyn(options)),
    )
    t.after(stop)
    const call = async (id, name, input = {}) => {
      const result = await handlers.get(name)(input, { panel: { id }, signal: AbortSignal.timeout(24000) })
      assert.equal(result.error, undefined, result.error)
      assert.deepEqual(result, JSON.parse(JSON.stringify(result)), 'Orca requires JSON-safe replies')
      return result.value
    }
    const texts = {},
      revisions = {}
    const sync = async (id, text) => {
      texts[id] = text
      await call(id, 'sync', {
        revision: (revisions[id] = (revisions[id] ?? 0) + 1),
        text,
        part: 0,
        last: true,
      })
    }
    const bind = async (id, file) => {
      const index = await call(id, 'files', { reset: true, query: file })
      assert.ok(index.files.some((r) => r.path === file))
      assert.deepEqual(await call(id, 'targets', { path: file }), ['Greetings.slnx'])
      const binding = await call(id, 'bind', { target: 'Greetings.slnx' })
      await sync(id, await readFile(path.join(root, file), 'utf8'))
      return binding.range
    }
    const feature = (id, method, params) => call(id, 'feature', { method, params, revision: revisions[id] })
    const diskText = await readFile(path.join(root, 'App/Caller.cs'), 'utf8')
    const hint = fileHint(diskText)
    const duplicate = 'App/Duplicate.cs'
    await writeFile(path.join(root, duplicate), diskText)
    assert.equal(await call('caller', 'prepare', hint), null)
    assert.deepEqual(await call('caller', 'prepare', { ...hint, background: true }), { ambiguous: true })
    assert.equal(await call('caller', 'autoBind', { hash: hint.hash }), null)
    assert.equal(runningServer, undefined)
    await rm(path.join(root, duplicate))
    assert.equal(await call('caller', 'prepare', hint), true)
    const preparedServer = runningServer
    assert.equal(preparedServer.documents.size, 0, 'preparing a solution must not open an editor buffer')
    const previewCaller = { panel: { id: 'caller' }, signal: AbortSignal.abort() }
    assert.deepEqual(await handlers.get('lease')({}, previewCaller), { value: true })
    assert.match((await handlers.get('sync')({}, previewCaller)).error, /Reconnect/)
    assert.equal((await call('caller', 'autoBind', { hash: hint.hash })).path, 'App/Caller.cs')
    await sync('caller', diskText)
    assert.equal(runningServer, preparedServer)
    // Orca may recreate the editor frame before the old panel lease expires.
    assert.equal(await call('caller', 'prepare', hint), true)
    assert.equal((await call('caller', 'autoBind', { hash: hint.hash })).path, 'App/Caller.cs')
    await sync('caller', diskText)
    const original = texts.caller
    const position = { line: 4, character: original.split('\n')[4].indexOf('Greet("') + 2 }
    let definition
    for (let i = 0; i < 30; i++) {
      definition = await feature('caller', 'definition', { position })
      if (definition?.length) break
      await delay(300)
    }
    assert.equal(definition[0]?.path, 'Core/IGreeting.cs')
    assert.equal(definition[0].range.start.line, 5)
    const loadedServer = runningServer
    await call('caller', 'close')
    await bind('caller', 'App/Caller.cs')
    assert.equal(runningServer, loadedServer, 'switching tabs should reuse the loaded solution')
    await call('caller', 'open', definition[0])
    assert.equal(opened[0].path, 'Core/IGreeting.cs')
    await bind('unrelated', 'Core/Greetings.cs')
    assert.deepEqual(await bind('interface', 'Core/IGreeting.cs'), definition[0].range)
    await call('caller', 'open', definition[0])
    assert.deepEqual(
      posts.find((p) => p.event === 'reveal'),
      { event: 'reveal', panel: 'interface', data: { range: definition[0].range } },
    )
    const impl = await feature('caller', 'implementation', { position })
    assert.deepEqual(impl.map((x) => [x.path, x.range.start.line]).sort(), [
      ['Core/Greetings.cs', 4],
      ['Core/Greetings.cs', 9],
    ])
    await bind('readers', 'App/Readers.cs')
    async function implementations(line, token) {
      const character = texts.readers.split('\n')[line].lastIndexOf(token) + 1
      const rows = await feature('readers', 'implementation', { position: { line, character } })
      return rows.map((r) => [r.path, r.range.start.line]).sort()
    }
    await t.test('implementation resolves namespace aliases, overloads and explicit interface dispatch across projects', async () => {
      assert.deepEqual(await implementations(4, 'Read('), [['App/Readers.cs', 1], ['App/Readers.cs', 10], ['Core/Readers.cs', 3]])
      const contract = await feature('readers', 'implementation', {
        position: { line: 5, character: texts.readers.split('\n')[5].indexOf('r.Read(') + 3 },
      })
      const remapped = contract.filter(row => row.path === 'App/Readers.cs' && row.range.start.line === 10)
      assert.equal(remapped.length, 1)
      assert.ok(remapped[0].range.start.character < texts.readers.split('\n')[10].indexOf('public override'))
      assert.deepEqual(await implementations(5, 'Read('), [['App/Readers.cs', 1], ['App/Readers.cs', 10], ['App/Readers.cs', 2], ['Core/Readers.cs', 3]])
      assert.deepEqual(await implementations(6, 'Read('), [['Core/Readers.cs', 7]])
      assert.deepEqual(await implementations(7, 'Read('), [['Core/Readers.cs', 2]])
      assert.deepEqual(await implementations(6, 'Second'), [])
      assert.deepEqual(await implementations(11, 'ReaderContract'), await implementations(8, 'IReader'))
    })
    await t.test('symbol search distinguishes namespaces and filename search spans the folder', async () => {
      const session = await call('caller', 'startSearch')
      const search = query => call('caller', 'search', { token: session.token, query })
      const { rows } = await search('#IReader')
      assert.deepEqual(rows.filter(row => row.name === 'IReader').map(row => row.detail).sort(), ['First', 'Second'])
      assert.ok(rows.every(row => row.range && row.path))
      assert.equal((await search('Core.csproj')).rows[0].path, 'Core/Core.csproj')
      await call('caller', 'openSearch', { token: session.token, ...rows[0] })
      assert.equal(opened.at(-1).path, rows[0].path)
    })
    assert.deepEqual(impl.map(row => row.label).sort(), ['Hello.Greet(string)', 'Welcome.Greet(string)'])
    assert.ok(impl.every(row => !('lines' in row)))
    const snippet = await call('caller', 'preview', impl[0])
    assert.match(snippet.lines[impl[0].range.start.line - snippet.firstLine], /Greet\(/)
    const refs = await feature('caller', 'references', { position, context: { includeDeclaration: true } })
    assert.ok(refs.some((r) => r.path === 'App/Caller.cs' && r.range.start.line === 4))
    assert.ok(refs.some((r) => r.path === 'Core/IGreeting.cs'))
    await t.test('edited project membership invalidates the connected owner', async () => {
      const project = path.join(root, 'App/App.csproj')
      await writeFile(project, (await readFile(project, 'utf8')).replace('</Project>',
        '<ItemGroup><Compile Remove="Caller.cs" /></ItemGroup></Project>'))
      // The project watcher now drives membership updates without an explorer refresh.
      let response
      for (let attempt = 0; attempt < 50; attempt++) {
        response = await handlers.get('feature')({ method: 'definition', params: { position }, revision: revisions.caller },
        { panel: { id: 'caller' }, signal: AbortSignal.timeout(10000) })
        if (response.error) break
        await delay(50)
      }
      assert.match(response.error, /No C# project contains/)
    })
    assert.equal(await readFile(path.join(root, 'App/Caller.cs'), 'utf8'), original)
  },
)
