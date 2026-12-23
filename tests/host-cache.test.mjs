import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { roslynHostArgs } from '../src/worker/workspace.mjs'

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'host-cache-'))
  const previousPath = process.env.PATH
  const packages = process.env.NUGET_PACKAGES
  process.env.PATH = root + path.delimiter + previousPath
  process.env.NUGET_PACKAGES = root
  t.after(async () => {
    process.env.PATH = previousPath
    if (packages === undefined) delete process.env.NUGET_PACKAGES
    else process.env.NUGET_PACKAGES = packages
    await rm(root, { recursive: true, force: true })
  })
  await writeFile(path.join(root, 'dotnet'), `#!/bin/sh
[ "$*" = "nuget locals global-packages --list --force-english-output" ] || exit 2
echo x >> calls
if [ -f fail ]; then exit 1; fi
if [ -f wait ]; then exec sleep 10; fi
echo "global-packages: $NUGET_PACKAGES"
`, { mode: 0o755 })
  async function tools(name) {
    const dir = path.join(root, name)
    await mkdir(dir)
    await writeFile(path.join(dir, 'Orca.Roslyn.dll'), '')
    await writeFile(path.join(dir, 'dotnet-tools.json'), JSON.stringify({ tools: { 'csharp-ls': { version: '1' } } }))
    return dir
  }
  async function restore() {
    const dir = path.join(process.env.NUGET_PACKAGES, 'csharp-ls/1/tools/net10.0/any')
    await mkdir(dir, { recursive: true })
    const deps = path.join(dir, 'CSharpLanguageServer.deps.json')
    await writeFile(deps, '')
    return deps
  }
  return { root, tools, restore, calls: dir => readFile(path.join(dir, 'calls'), 'utf8') }
}

test('host discovery reuses successful lookups per tool directory and environment', { skip: process.platform === 'win32' }, async t => {
  const { root, tools, restore, calls } = await fixture(t)
  const dir = await tools('one')
  const deps = await restore()
  assert.equal((await roslynHostArgs(dir))[2], deps)
  await assert.rejects(roslynHostArgs(dir, AbortSignal.abort()), { name: 'AbortError' })
  assert.equal((await roslynHostArgs(dir))[2], deps)
  assert.equal(await calls(dir), 'x\n')
  const other = await tools('two')
  await roslynHostArgs(other)
  assert.equal(await calls(other), 'x\n')
  process.env.NUGET_PACKAGES = path.join(root, 'alternate')
  const alternate = await restore()
  assert.equal((await roslynHostArgs(dir))[2], alternate)
  assert.equal(await calls(dir), 'x\nx\n')
})

test('failed, cancelled and missing tool lookups can retry', { skip: process.platform === 'win32' }, async t => {
  const { tools, restore, calls } = await fixture(t)
  const dir = await tools('retry')
  const fail = path.join(dir, 'fail')
  await writeFile(fail, '')
  await assert.rejects(roslynHostArgs(dir), { code: 1 })
  await rm(fail)
  const wait = path.join(dir, 'wait')
  await writeFile(wait, '')
  const controller = new AbortController()
  const cancelled = assert.rejects(roslynHostArgs(dir, controller.signal), { name: 'AbortError' })
  const deadline = AbortSignal.timeout(5000)
  while (await calls(dir) === 'x\n') await delay(10, undefined, { signal: deadline })
  controller.abort()
  await cancelled
  await rm(wait)
  await assert.rejects(roslynHostArgs(dir), /dotnet tool restore/)
  const deps = await restore()
  assert.equal((await roslynHostArgs(dir))[2], deps)
  assert.equal(await calls(dir), 'x\nx\nx\nx\n')
  await rm(deps)
  await assert.rejects(roslynHostArgs(dir), /dotnet tool restore/)
  await restore()
  assert.equal((await roslynHostArgs(dir))[2], deps)
})
