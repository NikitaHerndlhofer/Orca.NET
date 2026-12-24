import { readable, sourceLocations } from './source-navigation.mjs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { readFile, realpath, stat } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  candidates,
  inside,
  resolveFile,
  findProjectTarget,
  restoreInputs,
} from './workspace.mjs'
import { workspaceIndex, searchFiles } from './search.mjs'
import { Roslyn } from './roslyn.mjs'
export { Roslyn }

const navigation = new Set(['definition', 'implementation', 'references'])
const methods = new Set([...navigation, 'semanticTokens/range', 'documentSymbol'])
const toolDir = fileURLToPath(new URL('./server/', import.meta.url))
let shutdown

export function createWorker(orca, serverDir = toolDir, startServer = (options) => new Roslyn(options)) {
  const log = message => orca.log?.('[navigation] ' + message)
  const elapsed = start => Math.round(performance.now() - start) + 'ms'
  function failure(error) {
    if (error?.name === 'AbortError') return 'cancelled'
    const kind = /Internal error: ([A-Za-z]+Exception)\b/.exec(error?.message)?.[1]
    return kind || (Number.isInteger(error?.code) ? 'rpc ' + error.code : 'failed')
  }
  const passive = new Map(), readers = new Map(), tabs = new Map(),
    previews = new Map(),
    editorRoutes = new Map(),
    servers = new Map(),
    choices = new Map(),
    jumps = new Map()
  const indexes = new Map(),
    preparing = new Map(),
    searches = new Map(),
    lastTargets = new Map()
  function indexFor(ws) {
    if (!indexes.has(ws.root)) {
      indexes.set(ws.root, workspaceIndex(ws.root, changes => {
        refreshRestored(ws, changes).catch(error => log('workspace '+failure(error)))
      }))
    }
    return indexes.get(ws.root)
  }
  let stopped = false
  const key = (...parts) => JSON.stringify(parts)
  function post(tab, event, data) {
    const route = editorRoutes.get(tab.id)
    orca.panels.post(event, route ? { ...data, editorInstance: route.instance } : data,
      { panel: route?.panel ?? tab.id })
  }
  async function workspace(workspaceId) {
    const id = workspaceId ?? (await orca.host.call('workspace.readContext'))?.workspaceId
    const { workspaces } = await orca.host.call('workspace.list')
    const ws = workspaces.find((w) => w.id === id)
    if (!ws || (ws.hostId && ws.hostId !== 'local'))
      throw Error('Open a local Orca workspace to connect Roslyn.')
    return { id: ws.id, name: ws.name, root: await realpath(ws.path) }
  }
  async function refreshRestored(ws, { assets, targets }) {
    if (stopped) return
    const sessions = [...servers].filter(([, server]) => server.root === ws.root)
    if (!sessions.length) return
    const inputs = new Map()
    function graph(target) {
      if (!inputs.has(target)) inputs.set(target, restoreInputs(ws.root, target, serverDir))
      return inputs.get(target)
    }
    const changed = new Set(assets)
    // An explicit successful restore may have no watcher (or no file writes).
    // Compare its evaluated inputs to the active solutions in that case.
    let unknownTarget = false
    if (!changed.size) {
      for (const target of targets) {
        try {
          for (const asset of await graph(target)) changed.add(asset)
        } catch (error) {
          unknownTarget = true
          log('workspace '+failure(error))
        }
      }
    }
    await Promise.all(sessions.map(async ([group, server]) => {
      let affected = unknownTarget || targets.includes(server.target)
      if (!affected) {
        try {
          server.restoreInputs ??= graph(server.target)
          affected = (await server.restoreInputs).some(file => changed.has(file))
        } catch (error) {
          log('workspace '+failure(error))
          affected = true // An incomplete graph cannot rule out a changed reference.
        }
      }
      if (!affected || stopped || servers.get(group) !== server || server.restored) return
      server.restored = true
      for (const tab of tabs.values()) if (tab.group === group) post(tab, 'refresh', {})
    }))
  }
  function takeJump(tab) {
    const id = key(tab.ws.id, tab.file),
      jump = jumps.get(id)
    jumps.delete(id)
    return jump?.expires > Date.now() ? jump.range : null
  }
  function resetIdle(group, server) {
    clearTimeout(server.suspendTimer)
    server.suspendTimer = setTimeout(() => {
      if (servers.get(group) !== server) return
      if (server.pending || [...searches.values()].some(s => s.page?.server === server)) return resetIdle(group,server)
      servers.delete(group)
      clearTimeout(server.idleTimer)
      log('idle shutdown')
      server.stop()
      for (const tab of tabs.values()) if (tab.group === group) {
        tabs.delete(tab.id)
        clearTimeout(tab.expiry)
        post(tab,'idle',{})
      }
    }, 120000)
    server.suspendTimer.unref()
  }
  async function service(tab) {
    const { group } = tab
    const { membership } = indexFor(tab.ws)
    let server = servers.get(group)
    if (server && (server.membership !== membership || server.restored)) {
      servers.delete(group)
      clearTimeout(server.idleTimer)
      clearTimeout(server.suspendTimer)
      server.stop()
      server = null
    }
    if (!server) {
      const started = performance.now()
      log('starting Roslyn ' + (/\.slnx?$/i.test(tab.target) ? 'solution' : 'project'))
      server = startServer({
        root: tab.ws.root,
        target: tab.target,
        toolDir: serverDir,
        log,
        refresh: () => {
          for (const t of tabs.values()) if (t.group === group) post(t, 'refresh', {})
        },
        onExit: (reason) => {
          if (servers.get(group) !== server) return
          servers.delete(group)
          clearTimeout(server.suspendTimer)
          for (const t of tabs.values())
            if (t.group === group) post(t, 'disconnected', { reason: reason.slice(-500) })
        },
      })
      server.ready?.then(() => log('Roslyn initialized ' + elapsed(started)), error => log('Roslyn startup ' + failure(error)))
      server.membership = membership
      server.target = tab.target
      server.root = tab.ws.root
      servers.set(group, server)
      server.replay = Promise.all(
        [...tabs.values()]
          .filter((t) => t.group === group && t.text !== undefined)
          .map((t) => server.sync(t.uri, t.text)),
      )
    }
    clearTimeout(server.idleTimer)
    await Promise.all([server.ready, server.replay])
    if (servers.get(group)===server) resetIdle(group,server)
    return server
  }
  function retireWhenIdle(group, server) {
    const idle = () =>
      servers.get(group) === server &&
      ![...searches.values()].some(session => session.page?.server === server) &&
      ![...tabs.values(), ...previews.values()].some((tab) => tab.group === group)
    if (!server || !idle()) return
    clearTimeout(server.idleTimer)
    server.idleTimer = setTimeout(() => {
      if (!idle()) return
      servers.delete(group)
      clearTimeout(server.suspendTimer)
      server.stop()
    }, 30000)
    server.idleTimer.unref()
  }
  function releasePreview(id) {
    const preview = previews.get(id)
    if (!preview) return
    clearTimeout(preview.expiry)
    previews.delete(id)
    retireWhenIdle(preview.group, servers.get(preview.group))
  }
  async function release(id, clearChoice = true) {
    if (clearChoice) choices.delete(id)
    preparing.get(id)?.abort()
    releasePreview(id)
    const tab = tabs.get(id)
    if (!tab) return
    clearTimeout(tab.expiry)
    tabs.delete(id)
    const server = servers.get(tab.group)
    await server?.closeDocument(tab.uri)
    retireWhenIdle(tab.group, server)
  }
  function location(ws, item) {
    const uri = item?.uri || item?.targetUri
    const range = item?.targetSelectionRange || item?.range
    if (!uri?.startsWith('file:') || !range) return null
    const file = fileURLToPath(uri)
    if (!inside(ws.root, file) || !/\.csx?$/i.test(file)) return null
    return { path: path.relative(ws.root, file), range, ...(item.label ? { label: item.label } : {}) }
  }
  async function workspaceLocations(ws, result, signal) {
    const rows = [result || []]
      .flat()
      .map((item) => location(ws, item))
      .filter(Boolean)
    const paths = [...new Set(rows.map((row) => row.path))]
    const safe = new Map()
    for (let i = 0; i < paths.length; i += 32) {
      signal?.throwIfAborted()
      await Promise.all(
        paths.slice(i, i + 32).map(async (rel) => {
          const file = await resolveFile(ws.root, rel, readable).catch(() => null)
          if (file) safe.set(rel, path.relative(ws.root, file))
        }),
      )
    }
    return rows.filter((row) => safe.has(row.path)).map((row) => ({ ...row, path: safe.get(row.path) }))
  }
  const register = (name, fn) =>
    orca.panels.handle(name, async (input, { panel, signal }) => {
      const start = performance.now()
      const action = (name === 'feature' || name === 'sourceFeature') && methods.has(input?.method)
        ? input.method : name
      try {
        const perDocument = panel.surface === 'editor' && panel.documentId
        const id = perDocument ? key(panel.id, panel.documentId) : panel.id
        if (perDocument && input?.editorInstance)
          editorRoutes.set(id, { panel: panel.id, instance: input.editorInstance })
        const value = await fn(input || {}, id, signal, panel)
        if (name === 'close') editorRoutes.delete(id)
        if (navigation.has(action) || ['prepare','open','search','documentSymbol','restore'].includes(action) ||
            (action === 'semanticTokens/range' && performance.now()-start > 500)) {
          const count = Array.isArray(value) ? ' results=' + value.length : value?.transfer ? ' chunked' : ''
          log(action + ' ' + elapsed(start) + count)
        }
        return { value: value ?? null }
      } catch (e) {
        log(action + ' ' + elapsed(start) + ' ' + failure(e))
        return { error: e.message || String(e), ...(e.code === 'unbound' ? { code: e.code } : {}) }
      }
    })
  async function ownerFor(ws, index, file, signal, preferred) {
    const jump = jumps.get(key(ws.id, file))
    const hint = jump?.expires > Date.now() ? jump : preferred
    const cache = indexFor(ws)
    const membership = cache.membership
    if (hint?.owner && hint.membership === membership) return hint.owner
    const project = hint?.project
    const target = hint?.target
    const cacheKey = key(file, project, target)
    if (cache.owners.has(cacheKey)) return cache.owners.get(cacheKey)
    // Reuse the solution that supplied this jump. Linked files and stale sessions
    // need the same MSBuild ownership checks as an independent file open.
    const group = key(ws.id, target)
    const loaded = !project && target && index.solutions.includes(target) && servers.get(group)
    if (loaded && loaded.root === ws.root && loaded.membership === membership && !loaded.restored && !loaded.closed) {
      const matches = await loaded.sendRequest('orca/documentOwner', { file }, signal).catch(() => null)
      signal?.throwIfAborted()
      if (matches?.length === 1 && servers.get(group) === loaded && !loaded.restored && cache.membership === membership) {
        const match = matches[0]
        const relative = path.relative(ws.root, match.project)
        if (index.projects.includes(relative) && inside(path.dirname(match.project), file))
          return { project: relative, target, display: match.display }
      }
    }
    const owner = await findProjectTarget(ws.root, index, path.relative(ws.root, file),
      { toolDir: serverDir, project, target, signal })
    if (owner && membership === cache.membership) cache.owners.set(cacheKey, owner)
    return owner
  }
  function documentIdentity(panel) {
    const identity = panel.surface === 'editor' && panel.document
    if (!identity) return null
    if (!identity.workspaceId || !identity.path || (identity.hostId && identity.hostId !== 'local'))
      throw Error('Open a local workspace file to connect Roslyn.')
    return identity
  }
  register('reader', async (_, id, signal, panel) => {
    const identity = documentIdentity(panel)
    if (!identity) return {pending:[...jumps.values()].some(j=>j.expires>Date.now())}
    const ws = await workspace(identity.workspaceId)
    const file = await resolveFile(ws.root, identity.path, readable)
    const reader = { ws, file, path:path.relative(ws.root,file), id }
    const pending = jumps.get(key(ws.id,file))
    if (/\.csx?$/i.test(file)) {
      passive.set(id, reader)
      return { path:reader.path, pending:pending?.expires > Date.now() }
    }
    readers.set(id, reader)
    return { path:reader.path, workspaceId:ws.id, range:takeJump(reader) }
  })
  register('sourceFeature', async ({method,params}, id, signal) => {
    const reader = readers.get(id)
    if (!reader || (!navigation.has(method) && method!=='documentSymbol')) throw Error('Reopen the source file.')
    const { ws } = reader
    const current = await workspace(ws.id)
    if (current.root!==ws.root) throw Error('Workspace changed.')
    const index = await indexFor(ws).read()
    const rows = await sourceLocations(ws,index,reader.path,params.position,method,signal)
    if (method === 'references') for (const row of rows) row.label += ' · source candidate'
    if (readers.get(id)!==reader) return null
    const json = JSON.stringify(rows)
    if (Buffer.byteLength(json) <= 200000) return rows
    const token = randomUUID()
    reader.responses ??= new Map()
    reader.responses.set(method, { token, json })
    return { transfer:token, length:json.length }
  })
  register('prepare', async ({ warm = true, background = false, ...input }, id, signal, panel) => {
    if (!input.hash || (!input.bytes && !documentIdentity(panel))) return
    // A reloaded editor frame may inherit a panel id that is still bound.
    // Keep the live buffer until the replacement verifies its source and binds.
    const previousTab = tabs.get(id)
    preparing.get(id)?.abort()
    releasePreview(id)
    const controller = new AbortController()
    preparing.set(id, controller)
    signal = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal
    const cancelled = () => signal.aborted || stopped
    let group, server
    try {
      const identity = documentIdentity(panel)
      const ws = await workspace(identity?.workspaceId)
      const cache = indexFor(ws)
      cache.refreshIfUnwatched()
      const { generation, membership } = cache
      const index = await cache.read(!identity)
      if (cancelled()) return
      let relative = identity?.path
      if (!identity) {
        const matches = (await candidates(ws.root, index, input)).filter(row => row.matches)
        if (background && matches.length > 1) return { ambiguous: true }
        if (matches.length !== 1) return
        relative = matches[0].path
      }
      if (!/\.cs$/i.test(relative)) return
      const file = await resolveFile(ws.root, relative, /\.cs$/i)
      const pending = jumps.get(key(ws.id, file))
      if (pending?.range && pending.expires > Date.now())
        post({ id }, 'destination', { hash: input.hash, range: pending.range })
      const owner = await ownerFor(ws, index, file, signal)
      if (!owner || cancelled()) return
      group = key(ws.id, owner.target)
      if (warm) {
        server = await service({ ws, target: owner.target, group })
        if (servers.get(group) !== server) return
      }
      if (cancelled() || tabs.get(id) !== previousTab) return
      const preview = { ws, group, file, owner, generation, membership, hint: input, identity }
      previews.set(id, preview)
      expireLease(id, preview)
      return true
    } finally {
      if (preparing.get(id) === controller) preparing.delete(id)
      retireWhenIdle(group, server)
    }
  })
  register('files', async (input, id) => {
    let choice = choices.get(id)
    if (!choice || input.reset) {
      const ws = await workspace()
      // The unfiltered connection lookup can establish identity without confirmation.
      // Refresh the inventory so recently created duplicates participate in that decision.
      const cache = indexFor(ws)
      const hint = input.reset && input.hash && !input.query ? input : null
      choice = {
        ws, hint, generation: cache.generation, membership: cache.membership,
        index: await cache.read(Boolean(hint)),
      }
      choices.set(id, choice)
    }
    const { ws, index } = choice
    const suggested = [...jumps.entries()]
      .filter(([, j]) => j.expires > Date.now() && j.workspaceId === ws.id)
      .reverse()
      .map(([, j]) => j.path)
    const files = await candidates(ws.root, index, input, suggested)
    if (choice.hint && input.reset && !input.query) {
      const matches = files.filter(row => row.matches)
      if (matches.length === 1) choice.unique = matches[0].path
    }
    return { workspace: ws.name, files, suggested }
  })
  register('openCandidate', async ({ path: rel }, id) => {
    const choice = choices.get(id)
    if (!choice?.index.files.includes(rel)) throw Error('Refresh the workspace file list.')
    await openFile(choice.ws, rel, null)
  })
  register('targets', async ({ path: rel }, id, signal) => {
    const choice = choices.get(id)
    if (!choice) throw Error('Refresh the workspace file list.')
    const lookup = (choice.lookup = Symbol())
    choice.owner = null
    const file = await resolveFile(choice.ws.root, rel, /\.cs$/i)
    const owner = await ownerFor(choice.ws, choice.index, file, signal)
    if (signal?.aborted || choices.get(id) !== choice || lookup !== choice.lookup)
      throw Error('Project lookup cancelled.')
    choice.file = file
    choice.owner = owner
    return owner ? [owner.target] : []
  })
  register('autoBind', ({ hash }, id, signal, panel) => verifiedBind(id, previews, hash, signal, documentIdentity(panel)))
  async function verifiedBind(id, pending, hash, signal, identity) {
    const choice = pending.get(id)
    if (!choice?.owner || choice.hint?.hash !== hash) return null
    if (identity?.path !== choice.identity?.path || identity?.workspaceId !== choice.identity?.workspaceId) return null
    const ws = await workspace(identity?.workspaceId)
    if (ws.id !== choice.ws.id || ws.root !== choice.ws.root) return null
    const cache = indexFor(ws)
    if (cache.generation !== choice.generation) {
      const generation = cache.generation
      const index = await cache.read(!identity)
      if (identity) {
        if (await resolveFile(ws.root, identity.path, /\.cs$/i) !== choice.file) return null
      } else {
        const matches = (await candidates(ws.root, index, choice.hint)).filter(row => row.matches)
        if (matches.length !== 1 || path.resolve(ws.root, matches[0].path) !== choice.file) return null
      }
      if (cache.membership !== choice.membership) {
        choice.owner = await ownerFor(ws, index, choice.file, signal)
        if (!choice.owner) return null
      }
      if (cache.generation !== generation) return { retry: true }
    }
    if (pending.get(id) !== choice || signal?.aborted) return null
    return bind(id, choice.owner.target, choice)
  }
  register('bind', async ({ target, hash }, id, signal) => {
    const choice = choices.get(id)
    if (!hash) return bind(id, target, choice)
    if (choice?.unique && path.resolve(choice.ws.root, choice.unique) === choice.file) {
      const result = await verifiedBind(id, choices, hash, signal)
      if (result?.target) return result
    }
    throw Error('The workspace changed. Try navigation again.')
  })
  async function bind(id, target, choice) {
    if (!choice?.owner || choice.owner.target !== target) throw Error('Refresh the current file connection.')
    const { ws, file } = choice
    await release(id)
    if ([...tabs.values()].some((t) => t.ws.id === ws.id && t.file === file))
      throw Error('This file is already connected in another C# tab.')
    const membership = indexFor(ws).membership
    const jump = jumps.get(key(ws.id, file))
    // The user may select another project row while this file is connecting.
    const owner = jump?.owner && jump.expires > Date.now() && jump.membership === membership
      ? jump.owner : choice.owner
    const tab = {
      id,
      ws,
      file,
      project: owner.project,
      target: owner.target,
      group: key(ws.id, owner.target),
      uri: pathToFileURL(file).href,
      revision: -1,
      membership,
    }
    tabs.set(id, tab)
    lastTargets.set(ws.id, owner.target)
    return { workspaceId: ws.id, path: path.relative(ws.root, file), ...owner, range: takeJump(tab) }
  }
  function binding(id) {
    const tab = tabs.get(id)
    if (!tab) throw Object.assign(Error('Reconnect this file to its workspace.'), { code: 'unbound' })
    return tab
  }
  async function applyOwner(tab, owner, generation) {
    if (owner.target !== tab.target) {
      const previous = tab.group,
        server = servers.get(previous)
      await server?.closeDocument(tab.uri)
      tab.target = owner.target
      tab.group = key(tab.ws.id, owner.target)
      retireWhenIdle(previous, server)
      if (tab.text !== undefined) await (await service(tab)).sync(tab.uri, tab.text)
    }
    tab.project = owner.project
    tab.membership = generation
    lastTargets.set(tab.ws.id, owner.target)
    post(tab, 'scope', { ...owner, path: path.relative(tab.ws.root, tab.file) })
  }
  async function checkMembership(tab) {
    const cache = indexFor(tab.ws)
    if (tab.membership === cache.membership) return
    if (tab.checking) return tab.checking
    const generation = cache.membership
    tab.checking = (async () => {
      const index = await cache.read()
      const previous = index.projects.includes(tab.project)
        ? await ownerFor(tab.ws, index, tab.file, undefined, { project: tab.project, target: tab.target })
        : null
      const owner = previous ?? await ownerFor(tab.ws, index, tab.file)
      if (tabs.get(tab.id) !== tab) throw Error('The active file changed.')
      if (!owner) throw Error('No C# project contains ' + path.relative(tab.ws.root, tab.file))
      await applyOwner(tab, owner, generation)
    })()
    try {
      await tab.checking
    } finally {
      tab.checking = null
    }
  }
  register('sync', async ({ revision, text, part, last, connection }, id, signal, panel) => {
    let resumed
    if (!tabs.has(id) && part === 0 && connection?.workspaceId) {
      // The editor outlives an idle worker and retains the path it already verified.
      const identity = documentIdentity(panel)
      if (identity && (identity.workspaceId !== connection.workspaceId || identity.path !== connection.path))
        throw Error('The active document changed. Reconnect this file.')
      const ws = await workspace(connection.workspaceId)
      const file = await resolveFile(ws.root, connection.path, /\.cs$/i)
      const index = await indexFor(ws).read()
      const options = { toolDir: serverDir, target: connection.target, signal }
      const previous = index.projects.includes(connection.project)
        ? await findProjectTarget(ws.root, index, connection.path, { ...options, project: connection.project })
        : null
      const owner = previous ?? await findProjectTarget(ws.root, index, connection.path, options)
      signal?.throwIfAborted()
      if (!owner) throw Error('No C# project contains ' + connection.path)
      resumed = await bind(id, owner.target, { ws, file, owner })
    }
    const tab = binding(id)
    if (revision < tab.revision) return
    if (part === 0) tab.buffer = { revision, chunks: [] }
    if (tab.buffer?.revision !== revision || part !== tab.buffer.chunks.length)
      throw Error('Retry document synchronization.')
    tab.buffer.chunks.push(text)
    if (!last) return resumed
    tab.text = tab.buffer.chunks.join('')
    tab.buffer = null
    tab.revision = revision
    await checkMembership(tab)
    const server = await service(tab)
    await server.sync(tab.uri, tab.text)
    return resumed
  })
  register('feature', async ({ method, params, revision }, id, signal) => {
    const tab = binding(id)
    if (!methods.has(method)) throw Error('Unknown C# editor action.')
    if (revision !== tab.revision) return null
    await checkMembership(tab)
    const server = await service(tab)
    const { preferExternal, ...request } = params
    const lookup = { textDocument: {uri:tab.uri}, position:params.position }
    const external = method === 'definition' || (method === 'implementation' && preferExternal)
      ? await server.sendRequest('orca/externalDefinition', {...lookup, metadataOnly:true}, signal) : null
    if (revision !== tab.revision || tabs.get(id) !== tab) return null
    let result
    if (external) {
      log(external.title.includes('Decompiled') ? 'framework decompiled' : 'external metadata')
      result = [{path:external.title,range:external.range,source:external.source}]
    } else if (method === 'references') {
      result = await server.sendRequest('orca/references', {...lookup,context:params.context ?? {includeDeclaration:true}}, signal)
    } else {
      result = await server.request(method, tab.uri, request, signal)
    }
    if (revision !== tab.revision || tabs.get(id) !== tab) return null
    if (method === 'semanticTokens/range' && result)
      result = { data: result.data, legend: server.tokenLegend }
    if (navigation.has(method) && !external) {
      result = await workspaceLocations(tab.ws, result, signal)
      if (method !== 'definition' || !result.length) {
        const index = await indexFor(tab.ws).read()
        index.related ??= { paths:index.paths.filter(f=>readable.test(f) && !/\.csx?$/i.test(f)), signatures:index.signatures }
        const contract = method === 'implementation' && index.related.paths.some(p=>/\.(fs[ix]?|vb)$/i.test(p))
          ? await server.sendRequest('orca/contract', {textDocument:{uri:tab.uri},position:params.position}, signal) : null
        if (index.related.paths.length && (method!=='implementation' || contract?.length)) {
          const other = await sourceLocations(tab.ws,index.related,path.relative(tab.ws.root,tab.file),params.position,method,signal,tab.text,contract)
          if (tabs.get(id)!==tab || tab.revision!==revision) return null
          result.push(...other.map(r=>({...r,label:r.label+' · source candidate'})))
        }
      }
      if (method === 'definition' && !result.length) {
        const document = await server.sendRequest('orca/externalDefinition', { textDocument: { uri: tab.uri }, position: params.position }, signal)
        if (tabs.get(id) !== tab || tab.revision !== revision) return null
        if (document) result = [{ path: document.title, range: document.range, source: document.source }]
      }
    }
    // Solution-wide references can exceed the Orca bridge limit.
    const json = JSON.stringify(result ?? null)
    if (Buffer.byteLength(json) <= 200000) return result
    const token = randomUUID()
    tab.responses ??= new Map()
    tab.responses.set(method, { token, json })
    return { transfer: token, length: json.length }
  })
  register('preview', async ({ path: rel, range }, id, signal) => {
    const tab = readers.get(id) || binding(id)
    const file = await resolveFile(tab.ws.root, rel, readable)
    const live = servers.get(tab.group)?.documents.get(pathToFileURL(file).href)
    const info = live || (await stat(file))
    const version = live ? 'live:' + live.version : 'disk:' + info.mtimeMs + ':' + info.size
    if (tab.preview?.file !== file || tab.preview.version !== version) {
      const text = live?.text ?? (await readFile(file, { encoding: 'utf8', signal }))
      tab.preview = { file, version, lines: text.split(/\r?\n/) }
    }
    const firstLine = Math.max(0, range.start.line - 3)
    const offsets = []
    const lines = tab.preview.lines.slice(firstLine, range.start.line + 4).map((text, i) => {
      const column = firstLine + i === range.start.line ? range.start.character : 0
      const start = text.length > 4000 ? Math.max(0, column - 200) : 0
      offsets.push(start)
      return text.slice(start, start + 4000)
    })
    return { firstLine, lines, offsets }
  })
  function releaseSymbolPage(page) {
    if (!page || page.server.closed) return
    page.server.sendRequest('orca/releaseSymbolPage', { token: page.token }).catch(error => {
      if (!page.server.closed) log('workspace '+failure(error))
    })
    retireWhenIdle(page.group, page.server)
  }
  function resetSearch(session) {
    const page = session.page
    session.page = null
    session.sequence = Symbol()
    releaseSymbolPage(page)
  }
  function endSearch(id) {
    const session = searches.get(id)
    if (session) resetSearch(session)
    searches.delete(id)
  }
  register('endSearch', ({ token }, id) => {
    if (searches.get(id)?.token === token) endSearch(id)
  })
  register('startSearch', async (_, id) => {
    const ws = await workspace()
    const cache = indexFor(ws)
    cache.refreshIfUnwatched()
    const index = await cache.read()
    const tab = tabs.get(id)
    if (tab?.ws.id === ws.id) await checkMembership(tab)
    const target =
      (tab?.ws.id === ws.id && tab.target) ||
      lastTargets.get(ws.id) ||
      (index.solutions.length === 1 && index.solutions[0]) ||
      (index.projects.length === 1 && index.projects[0]) ||
      null
    const session = { ws, target, token: randomUUID() }
    endSearch(id)
    searches.set(id, session)
    return { token: session.token, workspace: ws.name, target }
  })
  register('search', async ({ token, query, offset = 0 }, id, signal) => {
    const session = searches.get(id)
    if (session?.token !== token) throw Error('Open Quick Open again.')
    const { ws } = session
    if (!offset) resetSearch(session)
    if (!query.startsWith('#')) return { rows: searchFiles(await indexFor(ws).read(), query) }
    const pattern = query.slice(1).trim()
    const sourceReader = readers.get(id)
    if (sourceReader && sourceReader.ws.id===ws.id) {
      const symbols = await sourceLocations(ws,await indexFor(ws).read(),sourceReader.path,null,'documentSymbol',signal)
      return { rows:symbols.filter(s=>s.name.toLowerCase().includes(pattern.toLowerCase())).slice(0,100)
        .map(s=>({...s,path:sourceReader.path,detail:sourceReader.path})),target:sourceReader.path }
    }
    const tab = tabs.get(id)
    session.target ||=
      (tab?.ws.id === ws.id && tab.target) || lastTargets.get(ws.id)
    const target = session.target
    if (!pattern || !target) return { rows: [], target: target || null }
    if (offset && (session.page?.pattern !== pattern || session.page.server.closed))
      throw Error('Search changed. Run the query again.')
    const sequence = session.sequence
    const group = key(ws.id, target)
    const page = offset ? session.page : { token: randomUUID(), pattern, group, server: await service({ ws, target, group }) }
    try {
      const result = await page.server.sendRequest('orca/workspaceSymbolPage', {
        query: pattern, root: ws.root, offset, token: page.token,
      }, signal)
      if (!offset && result.more) {
        if (searches.get(id) === session && session.sequence === sequence && !signal?.aborted) session.page = page
        else releaseSymbolPage(page)
      }
      const rows = []
      for (const symbol of result.rows) {
        const loc = location(ws, symbol.location)
        if (loc) rows.push({ ...loc, name: symbol.name, kind: symbol.kind, detail: symbol.containerName || '' })
      }
      return { rows, target, more: result.more }
    } catch (error) {
      // A cancellation can cross a completed first page on the transport.
      if (!offset) releaseSymbolPage(page)
      throw error
    } finally {
      retireWhenIdle(group, page.server)
    }
  })
  register('openSearch', async ({ token, path: rel, range }, id) => {
    const session = searches.get(id)
    if (session?.token !== token) throw Error('Open Quick Open again.')
    const ws = await workspace()
    if (ws.root !== session.ws.root || ws.id !== session.ws.id) throw Error('The active workspace changed.')
    if (readable.test(rel)) return openFile(ws, rel, range, { target: session.target })
    await resolveFile(ws.root, rel, /./)
    await orca.host.call('editor.open', { workspaceId: ws.id, path: rel })
  })
  register('resultPart', ({ method, token, offset }, id) => {
    const tab = readers.get(id) || binding(id)
    const response = tab.responses?.get(method)
    if (!response || response.token !== token) return null
    const part = response.json.slice(offset, offset + 24000)
    if (offset + part.length >= response.json.length) tab.responses.delete(method)
    return part
  })
  async function openFile(ws, rel, range, context) {
    const file = await resolveFile(ws.root, rel, readable)
    for (const [k, j] of jumps) if (j.expires <= Date.now()) jumps.delete(k)
    const k = key(ws.id, file)
    jumps.delete(k)
    const jump = { workspaceId: ws.id, path: rel, ...context, range, expires: Date.now() + 120000 }
    jumps.set(k, jump)
    try {
      await orca.host.call('editor.open', { workspaceId: ws.id, path: rel })
    } catch (e) {
      if (jumps.get(k) === jump) jumps.delete(k)
      throw e
    }
    const dest = [...tabs.values(), ...readers.values(), ...passive.values()].find((t) => t.ws.id === ws.id && t.file === file)
    if (dest && jumps.get(k) === jump) {
      if (jump.owner && jump.membership === indexFor(ws).membership &&
          (dest.project !== jump.owner.project || dest.target !== jump.owner.target)) {
        await applyOwner(dest, jump.owner, jump.membership)
        post(dest, 'refresh', {})
      }
      const selection = takeJump(dest)
      if (selection) post(dest, 'reveal', { range: selection })
    }
  }
  register('open', ({ path: rel, range }, id) => {
    const tab = readers.get(id) || binding(id)
    return openFile(tab.ws, rel, range, { target: tab.target })
  })
  function expireLease(id, tab) {
    tab.expiry = setTimeout(() => {
      if (previews.get(id) === tab) releasePreview(id)
      else if (tabs.get(id) === tab) release(id, false).catch((e) => log('release '+failure(e)))
    }, 10000)
    tab.expiry.unref()
  }
  register('lease', async (_, id, signal) => {
    const tab = previews.get(id) || binding(id)
    clearTimeout(tab.expiry)
    const token = (tab.lease = Symbol())
    await new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timer)
        signal.removeEventListener('abort', finish)
        resolve()
      }
      const timer = setTimeout(finish, 40000)
      signal.addEventListener('abort', finish, { once: true })
      if (signal.aborted) finish()
    })
    if ((tabs.get(id) || previews.get(id)) === tab && tab.lease === token) expireLease(id, tab)
    return true
  })
  register('close', (_, id) => {
    passive.delete(id)
    readers.delete(id)
    endSearch(id)
    return release(id)
  })
  return () => {
    stopped = true
    for (const task of preparing.values()) task.abort()
    for (const cache of indexes.values()) cache.close()
    for (const server of servers.values()) {
      clearTimeout(server.idleTimer)
      clearTimeout(server.suspendTimer)
      server.stop()
    }
    servers.clear()
    for (const tab of [...tabs.values(), ...previews.values()]) clearTimeout(tab.expiry)
    passive.clear()
    readers.clear()
    tabs.clear()
    previews.clear()
  }
}
export default function activate(orca) {
  shutdown = createWorker(orca)
}
export function deactivate() {
  shutdown?.()
}
