import test from 'node:test'
import assert from 'node:assert/strict'
import { channel } from 'node:diagnostics_channel'
import { realpath, readFile, cp, rm, mkdtemp } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createWorker } from '../dist/csharp/worker.mjs'
import { fileHint } from '../src/file-hint.mjs'

test('passive open launches no child, idle session sleeps and an active lookup keeps it alive', async (t) => {
  const root = await realpath(await mkdtemp(path.join(os.tmpdir(), 'dotnet-idle-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  await cp(new URL('./fixture/', import.meta.url), root, { recursive: true })
  const sessions = [],
    handlers = new Map(),
    events = [],
    processes = []
  const spawned = ({ process }) => processes.push(process)
  channel('child_process').subscribe(spawned)
  t.after(() => channel('child_process').unsubscribe(spawned))
  const stop = createWorker(
    {
      panels: { handle: (name, fn) => handlers.set(name, fn), post: (event) => events.push(event) },
      host: {
        call: async (method) =>
          method === 'workspace.list' ? { workspaces: [{ id: 'demo', path: root }] } : { workspaceId: 'demo' },
      },
    },
    undefined,
    () => {
      const server = {
        pending: 0,
        closed: false,
        async sync() {},
        stop() {
          this.closed = true
        },
      }
      sessions.push(server)
      return server
    },
  )
  t.after(stop)
  const file = 'App/Caller.cs',
    panel = { id: file, surface: 'editor', document: { workspaceId: 'demo', path: file } }
  const call = async (name, input = {}) => {
    const reply = await handlers.get(name)(input, { panel })
    assert.equal(reply.error, undefined)
    return reply.value
  }
  await call('reader')
  assert.equal(sessions.length, 0)
  assert.equal(processes.length, 0)
  const text = await readFile(path.join(root, file), 'utf8')
  const hint = fileHint(text)
  await call('prepare', hint)
  await call('autoBind', hint)
  t.mock.timers.enable({ apis: ['setTimeout'] })
  await call('sync', { revision: 0, text, part: 0, last: true })
  assert.equal(sessions.length, 1)
  sessions[0].pending++
  t.mock.timers.tick(120000)
  assert.equal(sessions[0].closed, false)
  sessions[0].pending--
  t.mock.timers.tick(120000)
  assert.equal(sessions[0].closed, true)
  assert.ok(events.includes('idle'))
  t.mock.timers.reset()
  await call('prepare', hint)
  await call('autoBind', hint)
  await call('sync', { revision: 1, text, part: 0, last: true })
  assert.equal(sessions.length, 2)
})
