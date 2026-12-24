import { lineNumbers, highlightActiveLine, drawSelection } from '@codemirror/view'
import { searchKeymap } from '@codemirror/search'
import { defaultKeymap } from '@codemirror/commands'
import { bracketMatching } from "@codemirror/language"
import { highlightSelectionMatches } from '@codemirror/search'
import { EditorState, Compartment, Prec } from '@codemirror/state'
import { Decoration, EditorView, keymap } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'
import { csharpLanguage } from '@codincod/codemirror-lang-csharp'

import { semanticField, setSemantic, semanticMarks } from './semantic.js'
import { quickOpen } from '../quick-open.js'
import { fileHint } from '../file-hint.mjs'
import { peekField, showPeek, closePeek } from './peek.js'

const sourceMode = document.body.dataset.language !== 'cs'
let identity, active = false
const readerSetup = [lineNumbers(), highlightActiveLine(), drawSelection(), bracketMatching(), keymap.of([...searchKeymap, ...defaultKeymap])]
const $ = (id) => document.getElementById(id)
const status = (message) => {
  $('status').title = $('status').textContent = message
  if ($('picker').open) $('picker-message').textContent = message
}
const showError = (error) => {
  const message = error.message || String(error)
  if (message.includes('C# navigation needs')) {
    $('recover').hidden = false
    status($('picker').open ? message + ' Close this dialog and retry.' : message)
  } else status(message)
}
const run =
  (fn) =>
  (...args) =>
    Promise.resolve()
      .then(() => fn(...args))
      .catch(showError)
const editorInstance = [...crypto.getRandomValues(new Uint32Array(4))].join('-')
function onEditorEvent(name, handler) {
  orca.plugin.on(name, data => {
    if (!data?.editorInstance || data.editorInstance === editorInstance) return handler(data)
  })
}
async function call(name, input = {}, options) {
  const reply = await orca.plugin.request(name, { ...input, editorInstance }, { timeoutMs: 120000, ...options })
  if (reply.error) throw Object.assign(Error(reply.error), { code: reply.code })
  return reply.value
}
const at = (doc, pos) => {
  const line = doc.lineAt(pos)
  return { line: line.number - 1, character: pos - line.from }
}
const offset = (doc, pos) => {
  const line = doc.line(Math.min(doc.lines, Math.max(1, pos.line + 1)))
  return line.from + Math.min(line.length, Math.max(0, pos.character))
}
let view,
  session,
  diskHint,
  bound,
  revision = 0,
  sent = -1,
  syncing,
  lease,
  searchVersion = 0,
  pickerVersion = 0
const colors = HighlightStyle.define([
  {
    tag: [tags.keyword, tags.modifier, tags.standard(tags.typeName), tags.bool, tags.null],
    color: 'var(--keyword)',
  },
  { tag: [tags.typeName, tags.className, tags.namespace], color: 'var(--type)' },
  { tag: tags.controlKeyword, color: 'var(--control)' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: 'var(--function)' },
  { tag: [tags.string, tags.character, tags.regexp], color: 'var(--string)' },
  { tag: tags.number, color: 'var(--number)' },
  { tag: tags.comment, color: 'var(--comment)' },
  { tag: tags.attributeName, color: 'var(--function)' },
  { tag: [tags.meta, tags.processingInstruction], color: 'var(--keyword)' },
])
// Keep the unchanged text on either side of an outside edit so CodeMirror can
// map the selection, including its direction, through a reload.
function replacementChange(before, after) {
  if (before.eq(after)) return []
  const a = before.toString(), b = after.toString()
  let from = 0, endA = a.length, endB = b.length
  while (from < endA && from < endB && a[from] === b[from]) from++
  while (endA > from && endB > from && a[endA - 1] === b[endB - 1]) { endA--; endB-- }
  return { from, to: endA, insert: after.slice(from, endB) }
}
function reveal(range) {
  if (!range) return
  const doc = view.state.doc
  view.dispatch({
    selection: { anchor: offset(doc, range.start), head: offset(doc, range.end) },
    scrollIntoView: true,
  })
  view.focus()
}
async function sync() {
  if (!bound) return
  if (syncing) return syncing
  syncing = (async () => {
    while (bound && sent !== revision) {
      const current = revision
      const text = view.state.doc.toString()
      const size = 24000
      for (let i = 0; i < Math.max(1, text.length); i += size) {
        const resumed = await call('sync', {
          ...(i === 0 && bound.workspaceId ? { connection: bound } : {}),
          revision: current,
          text: text.slice(i, i + size),
          part: i / size,
          last: i + size >= text.length,
        })
        if (resumed && bound?.workspaceId === resumed.workspaceId && bound.path === resumed.path) {
          setScope(resumed, resumed.path, resumed.target)
          beginLease()
          status('')
        }
      }
      sent = current
    }
  })()
  try {
    await syncing
  } finally {
    syncing = null
  }
}
function recover(error) {
  if (!bound) return
  showError(error)
  $('connect').hidden = false
  $('connect').textContent = 'Reconnect'
}
async function feature(method, params = {}, signal, retry = true) {
  if (sourceMode) await identity
  if (!bound) return null
  const current = revision, binding = bound
  try {
    if (!sourceMode) await sync()
    if (binding !== bound || revision !== current) return null
    const result = await call(sourceMode ? 'sourceFeature' : 'feature', { method, params, revision: current }, { signal })
    if (binding !== bound || revision !== current) return null
    if (!result?.transfer) return result
    let json = ''
    while (json.length < result.length) {
      const part = await call(
        'resultPart',
        { method, token: result.transfer, offset: json.length },
        { signal },
      )
      if (!part || binding !== bound || revision !== current) return null
      json += part
    }
    return JSON.parse(json)
  } catch (e) {
    if (signal?.aborted) return null
    if (retry && e.code === 'unbound' && binding === bound && binding.workspaceId && current === revision) {
      sent = -1
      return feature(method, params, signal, false)
    }
    showError(e)
    return null
  }
}
let semanticTimer, semanticRequest, colored
function cancelColors() {
  clearTimeout(semanticTimer)
  semanticRequest?.abort()
  colored = null
}
function colorViewport(scrolling = false) {
  if (sourceMode) return
  const doc = view.state.doc
  const { from, to } = view.viewport
  if (scrolling && colored?.doc === doc && colored.from <= from && colored.to >= to) return
  cancelColors()
  if (!bound) return
  const controller = semanticRequest = new AbortController()
  semanticTimer = setTimeout(async () => {
    const first = doc.lineAt(from).number, last = doc.lineAt(to).number
    // Keep nearby lines colored during small scrolls. Bound the work on large files.
    const margin = Math.min(50, Math.ceil((last - first) / 2))
    const start = doc.line(Math.max(1, first - margin)).from
    const end = doc.line(Math.min(doc.lines, last + margin)).to
    colored = { doc, from: start, to: end }
    const range = { start: at(doc, start), end: at(doc, end) }
    const result = await feature('semanticTokens/range', { range }, controller.signal)
    if (controller.signal.aborted || doc !== view.state.doc) return
    if (!result?.legend) { colored = null; return }
    view.dispatch({ effects: setSemantic.of(semanticMarks(doc, result)) })
  }, scrolling ? 32 : 0)
}
function picker(title, rows, choose, search) {
  const dlg = $('picker'),
    input = $('query')
  const generation = ++pickerVersion
  const controller = new AbortController()
  ++searchVersion
  let busy = false
  const step = {
    signal: controller.signal,
    active: () => dlg.open && pickerVersion === generation,
    finish() {
      if (step.active()) dlg.close()
    },
  }
  const dismiss = () => {
    controller.abort()
    if (busy) {
      navigationRequest?.abort()
      status('')
    }
    dlg.close()
  }
  dlg.oncancel = (event) => {
    event.preventDefault()
    dismiss()
  }
  $('dismiss').onclick = dismiss
  $('picker-message').textContent = ''
  $('heading').textContent = title
  input.placeholder = title === 'Go to Symbol in File' ? 'Filter symbols in this file' : 'Filter by workspace path'
  input.setAttribute('aria-label', input.placeholder)
  input.hidden = !search
  input.value = ''
  const paint = (items) => {
    $('items').replaceChildren()
    if (!items.length) $('items').textContent = 'No matches'
    for (const row of items) {
      const btn = document.createElement('button')
      btn.textContent = row.label
      btn.onclick = async () => {
        if (busy) return
        busy = true
        input.disabled = true
        for (const button of $('items').children) button.disabled = true
        try {
          await choose(row, step)
        } catch (error) {
          if (step.active()) showError(error)
        } finally {
          if (step.active()) {
            busy = false
            input.disabled = false
            for (const button of $('items').children) button.disabled = false
          }
        }
      }
      $('items').append(btn)
    }
  }
  input.oninput = run(async () => {
    const request = ++searchVersion
    const items = await search(input.value)
    if (request === searchVersion && step.active() && !busy) paint(items)
  })
  input.onkeydown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      $('items').querySelector('button')?.focus()
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      $('items').querySelector('button')?.click()
    }
  }
  $('items').onkeydown = (e) => {
    const next =
      e.key === 'ArrowDown'
        ? e.target.nextElementSibling
        : e.key === 'ArrowUp'
          ? e.target.previousElementSibling
          : null
    if (next) {
      e.preventDefault()
      next.focus()
    }
  }
  input.disabled = false
  paint(rows)
  if (!dlg.open) dlg.showModal()
  ;(search ? input : $('items').firstElementChild || $('dismiss')).focus()
}
let autoConnection, prepareOnDemand
function setScope(response, path, target) {
  const workspaceId = response.workspaceId ?? bound?.workspaceId
  if (bound?.path !== path || bound.workspaceId !== workspaceId) bound = { path, workspaceId }
  bound.target = target
  if (response.project) bound.project = response.project
  $('recover').hidden = true
  $('connect').hidden = true
  const project =
    response.project
      ?.split(/[\\/]/)
      .pop()
      .replace(/\.csproj$/i, '') || target
  const parts = [project, ...(response.display || path).split(/[\\/]/)]
  $('crumbs').replaceChildren(
    ...parts.map((part) => {
      const span = document.createElement('span')
      span.title = span.textContent = part
      return span
    }),
  )
  $('crumbs').title = path + ' · ' + target
}
let frameVisible = false
async function attach(response, path, target) {
  setScope(response, path, target)
  beginLease()
  sent = -1
  try {
    await sync()
    return true
  } catch (error) {
    recover(error)
    return false
  }
}
async function connect(afterBind, command) {
  if (sourceMode) {
    await identity
    if (bound && afterBind) return afterBind()
    return
  }
  active = true
  diskHint ??= fileHint(view.state.doc.toString())
  if (!bound && !autoConnection) prepareOnDemand()
  if (autoConnection && !bound) {
    status('Connecting to the workspace…')
    await autoConnection
    if (bound) {
      status('')
      if (afterBind) await afterBind()
      return
    }
  }
  const hint = diskHint
  const list = (query, reset) => call('files', { ...hint, query, reset })
  status('Finding this file in the workspace…')
  const result = await list('', true)
  const knownSource = result.files.some((file) => file.matches)
  const rows = ({ files, suggested }, query = '') => {
    const matches = files.filter((file) => file.matches)
    const recent = files.filter((file) => suggested.includes(file.path))
    const initial = matches.length ? matches : recent
    return (query.trim() || !initial.length ? files : initial).map((file) => {
      const open = knownSource && !file.matches
      let label = file.path
      if (open) label += ' · open file'
      else if (file.matches) label += ' · matching text'
      else if (suggested.includes(file.path)) label += ' · recently opened'
      return { path: file.path, label, open }
    })
  }
  status('')
  async function choose(file, step) {
    if (file.open) {
      status('Opening ' + file.path + '…')
      await call('openCandidate', { path: file.path })
      step?.finish()
      status('')
      return
    }
    if (/\.csx$/i.test(file.path)) {
      await detach()
      if (!afterBind) step?.finish()
      status('C# script · standalone highlighting')
      return
    }
    status('Finding the project for ' + file.path.split(/[\\/]/).pop() + '…')
    const choices = await call('targets', { path: file.path }, { signal: step?.signal })
    if (step && !step.active()) return
    if (!choices.length) {
      if (!afterBind) step?.finish()
      status('No C# project contains ' + file.path)
      return
    }
    const target = choices[0]
    status('Loading ' + target)
    if (syncing) await syncing.catch(() => {})
    if (step && !step.active()) return
    if (!step && diskHint.hash !== hint.hash) {
      status('The source changed. Select the symbol again.')
      return
    }
    const response = await call('bind', step ? { target } : { target, hash: hint.hash })
    if (!(await attach(response, file.path, response.target || target))) return
    if (step && !step.active()) {
      colorViewport()
      return
    }
    status('')
    if (afterBind) {
      if (step) {
        $('items').replaceChildren()
        $('query').hidden = true
      }
      try {
        await afterBind(step)
      } finally {
        colorViewport()
      }
    } else {
      step?.finish()
      reveal(response.range)
      view.focus()
      colorViewport()
    }
  }
  const matches = result.files.filter(file => file.matches)
  if (!bound && matches.length === 1 && /\.cs$/i.test(matches[0].path)) {
    return choose(matches[0])
  }
  picker(
    'Confirm the current file · ' + (command || result.workspace),
    rows(result),
    choose,
    async (q) => rows(await list(q, false), q),
  )
}
async function detach() {
  cancelColors()
  bound = null
  lease?.abort()
  if (syncing) await syncing.catch(() => {})
  await call('close')
  view.dispatch({ effects: setSemantic.of(Decoration.none) })
  $('crumbs').replaceChildren()
  $('connect').hidden = false
  $('connect').textContent = 'Connect this file'
  $('recover').hidden = true
}
function beginLease() {
  lease?.abort()
  const controller = (lease = new AbortController())
  ;(async () => {
    while (!controller.signal.aborted) {
      try {
        await call('lease', {}, { signal: controller.signal, timeoutMs: 55000 })
      } catch (e) {
        if (!controller.signal.aborted && bound) {
          if (e.code === 'unbound') sent = -1
          else showError(e)
        }
        break
      }
    }
  })()
}
let navigationRequest
async function navigate(method, label, peek = false) {
  const { state } = view
  const selection = state.selection.main
  // A double-click or a search match leaves the selection head just past
  // the identifier. Ask Roslyn about the token inside that selection.
  const word = state.wordAt(selection.empty ? selection.head : selection.from)
  const onWord = word && (selection.empty || (selection.from === word.from && selection.to === word.to))
  const pos = onWord ? word.from + Math.floor((word.to - word.from) / 2) : selection.head
  const position = at(state.doc, pos)
  if (!bound) {
    navigationRequest?.abort()
    const pending = (navigationRequest = new AbortController())
    return connect((step) => {
      if (pending.signal.aborted) return
      if (!state.doc.eq(view.state.doc)) {
        status('The source changed. Select the symbol again.')
        return
      }
      return findLocations(method, label, position, step, peek)
    }, 'Find ' + label.toLowerCase())
  }
  return findLocations(method, label, position, null, peek)
}
function wordRange(state, position) {
  const pos = offset(state.doc, position)
  const word = state.wordAt(pos)
  return word ? [word.from, word.to] : [pos, pos]
}
async function findLocations(method, label, position, step, peek, includeDeclaration = true) {
  navigationRequest?.abort()
  const request = (navigationRequest = new AbortController())
  if (sourceMode && method === 'implementationOrDefinition') label = 'Definitions'
  const progress = method === 'implementationOrDefinition' ? 'Resolving symbol…' : 'Finding ' + label.toLowerCase() + '…'
  status(progress)
  // Keep both lookups under the same cancellation token and captured position.
  const preferImplementation = method === 'implementationOrDefinition'
  if (preferImplementation) method = sourceMode ? 'definition' : 'implementation'
  let results = await feature(
    method,
    {
      position,
      ...(preferImplementation && !sourceMode ? { preferExternal: true } : {}),
      ...(method === 'references' ? { context: { includeDeclaration } } : {}),
    },
    request.signal,
  )
  if (preferImplementation && method === 'implementation' && results?.length === 0 && !request.signal.aborted &&
      navigationRequest === request && (!step || step.active())) {
    method = 'definition'
    label = 'Definitions'
    results = await feature(method, { position }, request.signal)
  }
  if (navigationRequest !== request) return
  navigationRequest = null
  if (step && !step.active()) return
  if (request.signal.aborted || !results) {
    if ($('status').textContent === progress)
      status(step ? 'Search interrupted. Close this dialog and try again.' : '')
    return
  }
  if (results.length === 0) {
    if (!step) closePeek(view)
    status('No source ' + label.toLowerCase() + ' found in ' + (bound.target || 'the workspace'))
    return
  }
  status('')
  if (results.length === 1 && typeof results[0].source === 'string') {
    step?.finish()
    showExternalDefinition(results[0])
    return
  }
  if (results.length === 1 && !peek && method !== 'references') {
    const item = results[0]
    status('Opening ' + item.path + '…')
    if (item.path !== bound.path) await call('open', { path: item.path, range: item.range })
    if (step && !step.active()) return
    step?.finish()
    if (item.path === bound.path) reveal(item.range)
    status('')
    return
  }
  step?.finish()
  showPeek(
    view,
    'Peek ' + label,
    results,
    (row, signal) => call('preview', { path: row.path, range: row.range }, { signal }),
    colors,
    view.state.sliceDoc(...wordRange(view.state, position)),
    run(async (row) => {
      if (row.path === bound.path) {
        closePeek(view)
        reveal(row.range)
      } else {
        await call('open', { path: row.path, range: row.range })
        closePeek(view, false)
      }
    }),
  )
}
function showExternalDefinition({ path, source, range }) {
  const dialog = $('external-definition')
  $('external-title').textContent = path + ' · Read-only'
  const reader = new EditorView({
    parent: $('external-source'), doc: source,
    extensions: [Prec.highest(keymap.of([{ key: 'Escape', run() { dialog.close(); return true } }])),
      readerSetup, csharpLanguage, syntaxHighlighting(colors),
      EditorState.readOnly.of(true), EditorView.editable.of(false),
      EditorView.contentAttributes.of({ tabindex: '0', 'aria-label': 'External C# declaration', 'aria-readonly': 'true' })],
  })
  const doc = reader.state.doc, anchor = offset(doc, range.start), head = offset(doc, range.end)
  dialog.onclose = () => { reader.destroy(); view.focus() }
  $('external-close').onclick = () => dialog.close()
  dialog.showModal()
  reader.dispatch({ selection: { anchor, head }, effects: EditorView.scrollIntoView(anchor, { y: 'center' }) })
  reader.focus()
}
async function fileOutline() {
  if (!bound) return connect(fileOutline, 'File outline')
  const doc = view.state.doc
  const symbols = await feature('documentSymbol')
  if (!symbols || doc !== view.state.doc) return
  const rows = []
  function collect(symbol, parents) {
    const label = [...parents, symbol.name].join(' › ')
    rows.push({ label, range: symbol.selectionRange || symbol.location?.range || symbol.range })
    for (const child of symbol.children || []) collect(child, [...parents, symbol.name])
  }
  for (const symbol of symbols) collect(symbol, [])
  picker('Go to Symbol in File', rows, (row, step) => {
    if (doc !== view.state.doc) throw Error('The document changed. Open the outline again.')
    step.finish()
    reveal(row.range)
  }, query => rows.filter(row => row.label.toLowerCase().includes(query.toLowerCase())))
}
function openSearch() {
  quickOpen(async (name, input, options) => {
    if (!sourceMode && name === 'search' && input.query.startsWith('#') && !bound) {
      if (!autoConnection) prepareOnDemand()
      await autoConnection
      options?.signal?.throwIfAborted()
    }
    return call(name, input, options)
  })
}
const actions = [
  ['Go to Definition', () => navigate('definition', 'Definitions')],
  ['Go to Implementation', () => navigate('implementation', 'Implementations')],
  ['Find References', () => navigate('references', 'References')],
  ['Peek Definition', () => navigate('definition', 'Definition', true)],
  ['Quick Open…', openSearch],
  ['Go to Symbol in File…', fileOutline],
]
function hideMenu() {
  $('commands').hidden = true
  $('actions').setAttribute('aria-expanded', 'false')
}
function menu(x, y) {
  const box = $('commands')
  box.replaceChildren()
  for (const [label, fn] of [
    ...actions,
    ...(sourceMode ? [] : [[bound ? 'Change connected file…' : 'Connect this file…', connect]]),
  ]) {
    const button = document.createElement('button')
    button.setAttribute('role', 'menuitem')
    button.textContent = label
    const mod = navigator.platform.includes('Mac') ? '⌘' : 'Ctrl+'
    const hint = {
      'Go to Definition': mod + 'B',
      'Go to Implementation': mod + (mod === '⌘' ? '⌥B' : 'Alt+B'),
      'Find References': 'Alt+F7',
      'Peek Definition': 'Alt+F12',
      'Quick Open…': mod + 'P',
    }[label]
    if (hint) {
      const shortcut = document.createElement('kbd')
      shortcut.setAttribute('aria-hidden', 'true')
      shortcut.textContent = hint
      button.append(shortcut)
    }
    button.onclick = run(async () => {
      hideMenu()
      view.focus()
      await fn()
    })
    box.append(button)
  }
  box.hidden = false
  $('actions').setAttribute('aria-expanded', 'true')
  box.style.left = Math.max(0, Math.min(x, innerWidth - box.offsetWidth)) + 'px'
  box.style.top = Math.max(0, Math.min(y, innerHeight - box.offsetHeight)) + 'px'
  box.firstChild.focus()
}
const wrap = new Compartment()
function typography(settings) {
  const style = document.documentElement.style
  style.setProperty('--mono', settings.cssFontFamily || settings.fontFamily)
  style.setProperty('--size', settings.fontSize + 'px')
  style.setProperty('--weight', settings.fontWeight)
  style.setProperty(
    '--leading',
    settings.lineHeight > 4 ? settings.lineHeight + 'px' : String(settings.lineHeight || 1.55),
  )
  style.setProperty('--ligatures', settings.fontLigatures ? 'normal' : 'none')
  view.dispatch({ effects: wrap.reconfigure(settings.wordWrap === 'on' ? EditorView.lineWrapping : []) })
  view.requestMeasure()
}
const shortcut = (key, fn) => ({
  key,
  run() {
    run(fn)()
    return true
  },
})
async function start() {
  session = await (window.readerSession || orca.document.session())
  delete window.readerSession
  $('first-screen')?.remove()
  let initialLocationPending = true
  view = new EditorView({
    parent: $('editor'),
    state: EditorState.create({
      doc: session.value,
      extensions: [
        readerSetup,
        highlightSelectionMatches({ wholeWords: true }),
        wrap.of([]),
        semanticField,
        peekField,
        syntaxHighlighting(colors),
        csharpLanguage,
        EditorState.readOnly.of(true), EditorView.editable.of(false),
        EditorView.contentAttributes.of({ tabindex: '0', 'aria-readonly': 'true' }),
        Prec.highest(
          keymap.of([
            shortcut('Mod-Shift-o', fileOutline),
            shortcut('Mod-b', actions[0][1]),
            shortcut('Mod-Alt-b', actions[1][1]),
            shortcut('Alt-F7', actions[2][1]),
            shortcut('F12', actions[0][1]),
            shortcut('Mod-F12', actions[1][1]),
            shortcut('Shift-F12', actions[2][1]),
            shortcut('Alt-F12', actions[3][1]),
            shortcut('Mod-p', openSearch),
          ]),
        ),
        EditorView.domEventHandlers({
          mousedown(e, v) {
            if (e.button !== 0 || !(navigator.platform.includes('Mac') ? e.metaKey : e.ctrlKey)) return false
            const pos = v.posAtCoords({ x: e.clientX, y: e.clientY })
            if (pos == null || !v.state.wordAt(pos)) return false
            e.preventDefault()
            v.dispatch({ selection: { anchor: pos } })
            if (e.altKey) run(actions[1][1])()
            else if (e.shiftKey) run(actions[0][1])()
            else run(() => navigate('implementationOrDefinition', 'Implementations'))()
            return true
          },
          contextmenu(e, v) {
            e.preventDefault()
            const pos = v.posAtCoords({ x: e.clientX, y: e.clientY })
            if (pos !== null) v.dispatch({ selection: { anchor: pos } })
            menu(e.clientX, e.clientY)
            return true
          },
        }),
        EditorView.updateListener.of((update) => {
          if (update.selectionSet || update.docChanged) {
            initialLocationPending = false
            if (update.docChanged || !$('picker').open) navigationRequest?.abort()
          }
          if (update.viewportChanged && !update.docChanged) colorViewport(true)
          if (!update.docChanged) return
          revision++
          if (bound && !sourceMode) {
            sync().catch(showError)
            colorViewport()
          }
        }),
      ],
    }),
  })
  const preparation = new AbortController()
  let retryAfter = 0, connectionTimer, reconnecting
  session.onReplace((value) => {
    const previousHash = diskHint?.hash
    diskHint = active ? fileHint(value) : null
    const doc = view.state.toText(value)
    view.dispatch({
      changes: replacementChange(view.state.doc, doc),
    })
    if (active && !bound && diskHint.hash !== previousHash) prepareVisibleTab()
  })
  $('connect').onclick = run(() => connect())
  $('quick').onclick = openSearch
  if (orca.host?.has('editor.readTypography')) {
    let changed = false
    orca.on('editor.typography.changed', (settings) => {
      changed = true
      typography(settings)
    })
    orca.host
      .call('editor.readTypography')
      .then((settings) => {
        if (!changed) typography(settings)
      })
      .catch(showError)
  }
  $('actions').onclick = () => {
    if (!$('commands').hidden) return hideMenu()
    const rect = $('actions').getBoundingClientRect()
    menu(rect.right, rect.bottom)
  }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#commands,#actions')) hideMenu()
  })
  $('commands').onfocusout = (e) => {
    if (!$('commands').contains(e.relatedTarget)) hideMenu()
  }
  $('commands').onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      hideMenu()
      $('actions').focus()
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const next =
        e.key === 'ArrowDown'
          ? e.target.nextElementSibling || $('commands').firstChild
          : e.target.previousElementSibling || $('commands').lastChild
      next.focus()
    }
  }
  $('recover').onclick = run(async () => {
    $('recover').hidden = true
    if (!bound) {
      await connect()
      return
    }
    sent = -1
    await sync()
    $('connect').hidden = true
    status('')
    colorViewport()
  })
  onEditorEvent('scope', (update) => {
    if (bound) setScope(update, update.path, update.target)
  })
  function revealInitial(range) {
    if (initialLocationPending && range) {
      initialLocationPending = false
      reveal(range)
    }
  }
  onEditorEvent('destination', ({ hash, range }) => {
    if (!bound && diskHint?.hash === hash) revealInitial(range)
  })
  onEditorEvent('reveal', (p) => {
    reveal(p.range)
    if (!sourceMode && !bound) prepareOnDemand()
  })
  onEditorEvent('refresh', () => colorViewport())
  onEditorEvent('idle', () => {
    if (!bound || sourceMode) return
    active = false
    bound = null
    sent = -1
    cancelColors()
    lease?.abort()
    $('connect').hidden = false
    $('connect').textContent = 'Load Roslyn'
  })
  onEditorEvent('disconnected', ({ reason }) => {
    if (!bound) return
    cancelColors()
    view.dispatch({ effects: setSemantic.of(Decoration.none) })
    sent = -1
    $('recover').hidden = !reason?.includes('C# navigation needs')
    recover(Error(reason || 'Roslyn disconnected. Reconnect to retry.'))
    if ($('recover').hidden) scheduleConnectionRetry()
  })
  prepareOnDemand = (retry = false, force = false) => {
    if (sourceMode) return identity
    active = true
    diskHint ??= fileHint(view.state.doc.toString())
    if (autoConnection || bound || preparation.signal.aborted || $('picker').open) return autoConnection
    if (!force && Date.now() < retryAfter) return
    if (diskHint) {
      const hint = diskHint
      autoConnection = (async () => {
        let response
        for (let attempt = 0; attempt < 2; attempt++) {
          const prepared = await call('prepare', { ...hint, warm: !retry, background: !retry }, { signal: preparation.signal })
          if (prepared?.ambiguous) return 'ambiguous'
          if (!prepared) return
          if (bound || preparation.signal.aborted || diskHint.hash !== hint.hash) return
          response = await call('autoBind', { hash: hint.hash })
          if (!response?.retry) break
        }
        if (!response?.target || preparation.signal.aborted) return
        if (!(await attach(response, response.path, response.target))) return
        status('')
        revealInitial(response.range)
        colorViewport()
      })().catch((error) => {
        if (!preparation.signal.aborted) showError(error)
      }).finally(() => {
        autoConnection = null
        if (!bound && retry) retryAfter = Date.now() + 2000
      })
    }
    return autoConnection
  }
  function scheduleConnectionRetry() {
    clearTimeout(connectionTimer)
    connectionTimer = setTimeout(() => ensureConnection(false), 1500)
  }
  async function ensureConnection(retryOnMiss) {
    if (preparation.signal.aborted || document.hidden || !frameVisible || $('picker').open) return
    if (!bound) {
      const result = await prepareOnDemand?.()
      if (retryOnMiss && !bound && diskHint.bytes && result !== 'ambiguous' && !preparation.signal.aborted)
        scheduleConnectionRetry()
      return
    }
    if ($('connect').hidden || !$('recover').hidden || reconnecting) return
    const connection = bound
    reconnecting = true
    try {
      sent = -1
      await sync()
      if (bound !== connection || preparation.signal.aborted) return
      $('connect').hidden = true
      status('')
      beginLease()
      colorViewport()
    } catch (error) {
      if (bound === connection) recover(error)
    } finally {
      reconnecting = false
    }
  }
  function prepareVisibleTab() {
    if (active && !sourceMode) void ensureConnection(true)
  }
  document.addEventListener('visibilitychange', prepareVisibleTab, { signal: preparation.signal })
  window.addEventListener('focus', prepareVisibleTab, { signal: preparation.signal })
  let lastWorkspace
  orca.on?.('workspace.changed', ({ context }) => {
    if (lastWorkspace === context?.workspaceId) return
    lastWorkspace = context?.workspaceId
    retryAfter = 0
    prepareVisibleTab()
  })
  const visibility = new IntersectionObserver(([entry]) => {
    frameVisible = entry.isIntersecting
    if (frameVisible) prepareVisibleTab()
  })
  identity = call('reader').then(info => {
    if (preparation.signal.aborted) return
    if (sourceMode) {
      $('connect').hidden = true
      if (!info?.workspaceId) return status('Navigation needs a local file with document identity.')
      bound = info
      $('crumbs').textContent = info.path
      revealInitial(info.range)
    } else if (info?.pending) {
      active = true
      prepareVisibleTab()
    }
  }).catch(showError)
  if (!sourceMode) {
    $('connect').textContent = 'Load Roslyn'
  }
  visibility.observe(document.documentElement)
  const jump = window.readerJump
  delete window.readerJump
  if (jump && session.value === jump.text && jump.offset <= view.state.doc.length) {
    view.dispatch({ selection:{anchor:jump.offset} })
    run(() => navigate(jump.alt ? 'implementation' : jump.shift ? 'definition' : 'implementationOrDefinition',
      jump.shift ? 'Definitions' : 'Implementations'))()
  }
  window.addEventListener(
    'pagehide',
    () => {
      visibility.disconnect()
      clearTimeout(connectionTimer)
      cancelColors()
      preparation.abort()
      bound = null
      lease?.abort()
      call('close').catch(() => {})
      session.dispose()
    },
    { once: true },
  )
}
start().catch(showError)
