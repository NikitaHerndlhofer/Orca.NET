import path from 'node:path'
import { spawn } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import {
  createMessageConnection,
  StreamMessageReader,
  StreamMessageWriter,
  CancellationTokenSource,
} from 'vscode-jsonrpc/node'
import { dotnet, roslynHostArgs } from './workspace.mjs'

export class Roslyn {
  constructor(options) {
    this.documents = new Map()
    this.pending = 0
    this.ready = this.start(options).catch((error) => {
      if (!this.closed) {
        this.closed = true
        this.child?.kill()
        this.rpc?.dispose()
        options.onExit?.(error.message)
      }
      throw error
    })
    this.ready.catch(() => {})
  }
  async start({ root, target, toolDir, log = () => {}, onExit = () => {}, refresh = () => {} }) {
    const host = await roslynHostArgs(toolDir)
    if (this.closed) throw Error('Roslyn stopped.')
    const uri = pathToFileURL(root).href
    const folders = [{ uri, name: path.basename(root) }]
    const solution = /\.slnx?$/i.test(target) ? [path.join(root, target)] : []
    const projectRoot = solution.length ? root : path.dirname(path.join(root, target))
    if (!solution.length)
      folders[0] = { uri: pathToFileURL(projectRoot).href, name: path.basename(projectRoot) }
    const child = spawn(
      dotnet(),
      [...host, ...solution],
      {
        cwd: toolDir,
        stdio: 'pipe',
        windowsHide: true,
      },
    )
    this.child = child
    this.rpc = createMessageConnection(
      new StreamMessageReader(child.stdout),
      new StreamMessageWriter(child.stdin),
    )
    let buffer = '', loadStart, warnings = 0
    this.rpc.onNotification('window/logMessage', ({message}) => {
      if (/^csharp-ls: Loading (solution|project)/.test(message)) {
        loadStart = performance.now()
        warnings = 0
        log('loading workspace')
      } else if (/^csharp-ls: Finished loading/.test(message)) {
        log('workspace loaded' + (loadStart ? ' ' + Math.round(performance.now()-loadStart) + 'ms' : '') + ' diagnostics=' + warnings)
      } else if (/msbuildWorkspace.Diagnostics/.test(message)) {
        warnings++
        if (warnings<=3) log('MSBuild ' + (message.includes('[Failure]') ? 'failure' : 'warning') +
          ' ' + (message.match(/\b(?:MSB|NETSDK|NU)\d{4}\b/)?.[0] || 'during workspace load'))
      }
    })
    child.stderr.on('data', (chunk) => {
      const lines = (buffer + chunk).split(/\r?\n/)
      buffer = lines.pop().slice(-512)
      for (const line of lines)
        if (/^orca-nav (missing-analyzers \d+|(?:decompile-fallback|failure) [A-Za-z]+Exception)$/.test(line)) log(line.slice(9))
    })
    const ended = (reason) => {
      if (this.closed) return
      this.closed = true
      this.rpc.dispose()
      onExit(reason)
    }
    child.on('error', (e) => ended(e.message))
    child.on('exit', (code,signal) => {
      if (!this.closed) log('Roslyn exited ' + (signal || code))
      ended('Roslyn stopped. Check plugin logs and the installed .NET SDK.')
    })
    this.rpc.onError(() => log('Roslyn transport error'))
    this.rpc.onClose(() => ended('Roslyn disconnected.'))
    this.rpc.onRequest('workspace/configuration', ({ items }) => items.map(() => ({})))
    this.rpc.onRequest('workspace/workspaceFolders', () => folders)
    for (const method of [
      'client/registerCapability',
      'client/unregisterCapability',
      'window/workDoneProgress/create',
    ])
      this.rpc.onRequest(method, () => null)
    this.rpc.onRequest('workspace/diagnostic/refresh', () => {
      refresh()
      return null
    })
    this.rpc.listen()
    return this.rpc
      .sendRequest('initialize', {
        processId: process.pid,
        rootUri: folders[0].uri,
        workspaceFolders: folders,
        capabilities: {
          general: { positionEncodings: ['utf-16'] },
          workspace: { configuration: true, workspaceFolders: true },
          textDocument: {
            documentSymbol: { hierarchicalDocumentSymbolSupport: true },
          },
        },
      })
      .then(({ capabilities }) => {
        this.tokenLegend = capabilities.semanticTokensProvider?.legend?.tokenTypes || []
        return this.rpc.sendNotification('initialized', {})
      })
  }
  async sync(uri, text) {
    await this.ready
    const prev = this.documents.get(uri)
    if (prev?.text === text) return
    const version = (prev?.version || 0) + 1
    this.documents.set(uri, { version, text })
    const textDocument = { uri, version }
    if (!prev)
      await this.rpc.sendNotification('textDocument/didOpen', {
        textDocument: { ...textDocument, languageId: 'csharp', text },
      })
    else
      await this.rpc.sendNotification('textDocument/didChange', { textDocument, contentChanges: [{ text }] })
  }
  async closeDocument(uri) {
    if (!this.closed && this.documents.delete(uri))
      await this.rpc.sendNotification('textDocument/didClose', { textDocument: { uri } })
  }
  async request(method, uri, params, signal) {
    return this.sendRequest('textDocument/' + method, { ...params, textDocument: { uri } }, signal)
  }
  async sendRequest(method, params, signal) {
    await this.ready
    signal?.throwIfAborted()
    const source = new CancellationTokenSource()
    const cancel = () => source.cancel()
    signal?.addEventListener('abort', cancel, { once: true })
    this.pending++
    try {
      return await this.rpc.sendRequest(method, params, source.token)
    } finally {
      signal?.removeEventListener('abort', cancel)
      this.pending--
      source.dispose()
    }
  }
  stop() {
    this.closed = true
    this.child?.kill()
    this.rpc?.dispose()
  }
}
