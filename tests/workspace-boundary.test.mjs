import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createWorker } from '../dist/csharp/worker.mjs'

test('Quick Open rejects stale results and out-of-workspace targets before opening a tab', async (t) => {
  const parent = await realpath(await mkdtemp(path.join(os.tmpdir(), 'orca-boundary-')))
  t.after(() => rm(parent, { recursive: true, force: true }))
  const root = path.join(parent, 'workspace')
  await mkdir(root)
  const outside = path.join(parent, 'Outside.fs')
  await writeFile(outside, 'module Outside')
  await writeFile(path.join(root, 'Inside.fs'), 'module Inside')
  await symlink(outside, path.join(root, 'Link.fs'))
  const handlers = new Map(),
    opened = []
  let selected = 'first'
  t.after(
    createWorker({
      panels: { handle: (name, handler) => handlers.set(name, handler) },
      host: {
        call: async (name, input) => {
          if (name === 'workspace.readContext') return { workspaceId: selected }
          if (name === 'workspace.list')
            return {
              workspaces: [
                { id: 'first', path: root },
                { id: 'second', path: parent },
              ],
            }
          if (name === 'editor.open') {
            opened.push(input)
            return { opened: true }
          }
          throw Error(name)
        },
      },
    }),
  )
  const call = (name, input) => handlers.get(name)(input, { panel: { id: 'source' } })
  const {
    value: { token },
  } = await call('startSearch')
  assert.deepEqual(
    (await call('search', { token, query: '.fs' })).value.rows.map((row) => row.name),
    ['Inside.fs'],
  )
  const open = (file) => call('openSearch', { token, path: file })
  for (const file of ['../Outside.fs', 'Link.fs', outside]) assert.match((await open(file)).error, /workspace/)
  selected = 'second'
  assert.match((await open('Inside.fs')).error, /workspace changed/)
  selected = 'first'
  assert.equal((await open('Inside.fs')).error, undefined)
  await call('endSearch', { token })
  assert.match((await open('Inside.fs')).error, /Quick Open/)
  assert.deepEqual(opened, [{ workspaceId: 'first', path: 'Inside.fs' }])
})
