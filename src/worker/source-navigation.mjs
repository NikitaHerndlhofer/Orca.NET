import path from 'node:path'
import { readFile } from 'node:fs/promises'
import { resolveFile } from './workspace.mjs'

export const readable = /\.(?:csx?|fs[ix]?|vb|razor|cshtml|a?xaml)$/i
const managed = /\.(?:cs|fs[ix]?|vb)$/i
const markup = /\.(?:razor|cshtml|a?xaml)$/i
const word = /[\p{L}_][\p{L}\p{N}_]*/gu
const stem = (file) =>
  path
    .basename(file)
    .replace(/\.(?:razor|cshtml|a?xaml)\.(?:cs|vb|fs)$/i, '')
    .replace(/\.[^.]+$/, '')
const equal = (a, b, fold) => (fold ? a.toLowerCase() === b.toLowerCase() : a === b)
const row = (file, name, line, character) => ({
  path: file,
  label: name,
  range: { start: { line, character }, end: { line, character: character + name.length } },
})

function mask(text, file) {
  const blanks = (value) => value.replace(/[^\r\n]/g, ' ')
  if (markup.test(file)) return text.replace(/<!--[\s\S]*?(?:-->|$)|@\*[\s\S]*?(?:\*@|$)/g, blanks)
  if (/\.vb$/i.test(file)) return text.replace(/"(?:[^"\n]|"")*"|'.*/g, blanks)
  if (/\.fs[ix]?$/i.test(file)) text = text.replace(/\(\*[\s\S]*?(?:\*\)|$)/g, blanks)
  return text.replace(
    /\/\/.*|\/\*[\s\S]*?(?:\*\/|$)|"""[\s\S]*?(?:"""|$)|@"(?:[^"]|"")*"|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)'/g,
    blanks,
  )
}

function declaration(file, line) {
  if (/\.fs[ix]?$/i.test(file))
    return /(?:^|\s)(?:type|module|exception|let|val|member|override|abstract|and)\s+(?:(?:inline|private|rec|mutable|internal|public|member|static)\s+)*(?:[\w']+\.)?([\w']+)/u.exec(
      line,
    )
  if (/\.vb$/i.test(file))
    return /^(?!\s*(?:End|Exit)\b)\s*(?:(?:Public|Private|Protected|Shared|Friend|Partial|ReadOnly|WriteOnly|Overrides|Overloads|Async|MustOverride|Default|NotInheritable)\s+)*(?:Class|Module|Structure|Interface|Enum|Function|Sub|Property|Event|Dim|Const)\s+\[?(\w+)/i.exec(
      line,
    )
  return /\b(?:class|struct|enum|interface|record(?:\s+(?:class|struct))?)\s+(\w+)|(?:^|[;{}\]])\s*(?:(?:public|protected|private|internal|static|readonly|async|partial|virtual|override|required|sealed)\s+)*[\w.<>,?\[\]]+\s+(\w+)(?=\s*(?:\(|\{|=>|;|=))/u.exec(
    line,
  )
}

// Data templates can override the parent binding type. Only open ancestors apply.
function bindingType(text, offset) {
  const stack = []
  for (const match of text.matchAll(/<!--[\s\S]*?-->|<\/?[\w.:_-]+(?:[^<>"']|"[^"]*"|'[^']*')*>/g)) {
    if (match.index > offset) break
    const tag = match[0]
    if (tag.startsWith('<!--')) continue
    if (tag.startsWith('</')) {
      stack.pop()
      continue
    }
    const type = /\bx:DataType\s*=\s*["'](?:\{x:Type\s+)?(?:[\w.]+:)?([\w.]+)/.exec(tag)?.[1]
    const current = type || stack.at(-1)
    if (match.index + tag.length > offset) return current
    if (!tag.endsWith('/>')) stack.push(current)
  }
  return stack.at(-1)
}

function context(file, text, pos) {
  text = text.replace(/\r\n?/g, '\n')
  const lines = text.split('\n')
  const line = lines[pos.line] || ''
  const found = [...line.matchAll(word)].find(
    (m) => m.index <= pos.character && pos.character <= m.index + m[0].length,
  )
  if (!found) return null
  const name = found[0]
  const before = line.slice(0, found.index)
  if (/\.a?xaml$/i.test(file)) {
    const type = bindingType(
      text,
      lines.slice(0, pos.line).reduce((sum, l) => sum + l.length + 1, 0) + found.index,
    )
    const binding = /\{(?:x:Bind|Binding|CompiledBinding)\b[^}]*$/i.test(before)
    const handler = !binding && /\w+\s*=\s*["']$/.test(before)
    if (binding || handler)
      return {
        name,
        owner:
          binding && type
            ? type.split('.').pop()
            : handler
              ? stem(file)
              : stem(file).replace(/View$/, '') + 'ViewModel',
      }
  }
  if (/\.(razor|cshtml)$/i.test(file)) {
    const prefix = lines.slice(0, pos.line).concat(before).join('\n')
    const tag = /<\/?(?:[\w.]+\.)?([A-Z]\w*)\b([^<>]*)$/.exec(prefix)
    const component = /<\/?(?:([\w.]+)\.)?$/.exec(before)
    if (component) return { name, component: true, namespace: component[1] }
    if (tag && /^\s*=/.test(line.slice(found.index + name.length))) return { name, owner: tag[1], parameter: true }
    if (before.endsWith('@') || before.endsWith('@(')) return { name, owner: stem(file) }
  }
  return { name }
}

function inFile(file, text, query, method) {
  const fold = /\.vb$/i.test(file) || query.fold
  const matches = (value) => equal(value, query.name, fold)
  const results = []
  if (
    query.namespace &&
    !new RegExp('(?:^|\\n)@namespace\\s+' + query.namespace.replaceAll('.', '\\.') + '(?:\\s|$)').test(text) &&
    !path.dirname(file).replaceAll(path.sep, '.').endsWith(query.namespace.split('.').pop())
  )
    return []
  if (query.component && method !== 'references' && /\.razor$/i.test(file) && matches(stem(file)))
    return [
      {
        ...row(file, query.name, 0, 0),
        range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
      },
    ]
  const lines = mask(text, file).split(/\r?\n/)
  let owner = stem(file),
    parameter = false,
    contractIndent = -1
  for (const [i, line] of lines.entries()) {
    if (method === 'references') {
      for (const token of line.matchAll(word))
        if (matches(token[0])) results.push(row(file, token[0], i, token.index))
      continue
    }
    const decl = declaration(file, line)
    const name = decl?.[1] || decl?.[2]
    if (/\b(?:class|type|structure|module|interface|record)\s+/i.test(line) && name) owner = name
    if (method === 'implementation') {
      if (query.contract) {
        if (/\.vb$/i.test(file)) {
          const implementsMember = /\bImplements\s+([\w.]+)\.(\w+)/i.exec(line)
          if (
            name &&
            implementsMember &&
            equal(implementsMember[1].split('.').pop(), query.contract, true) &&
            matches(implementsMember[2])
          )
            results.push(row(file, name, i, decl.index + decl[0].lastIndexOf(name)))
        } else {
          const indent = line.search(/\S/)
          if (indent >= 0 && indent <= contractIndent) contractIndent = -1
          const block = /^\s*interface\s+([\w.]+)(?:<[^>]+>)?\s+with\b/.exec(line)
          if (block && block[1].split('.').pop() === query.contract) contractIndent = indent
          if (contractIndent >= 0 && name && matches(name) && /\bmember\b/.test(line))
            results.push(row(file, name, i, decl.index + decl[0].lastIndexOf(name)))
        }
        continue
      }
      const base = /\b(?:implements|inherits|interface|inherit)\s+|\b(?:class|struct|record)\s+\w+\s*:\s*/i.exec(
        line,
      )
      if (base && !/^\s*(?:public\s+)?interface\s+\w+\s*$/i.test(line)) {
        const rest = line.slice(base.index + base[0].length)
        const token = [...rest.matchAll(word)].find((m) => matches(m[0]))
        if (token) results.push(row(file, token[0], i, base.index + base[0].length + token.index))
      }
      continue
    }
    if (/\[(?:[\w.]+\.)?(?:Cascading)?Parameter(?:Attribute)?\b/.test(line)) parameter = true
    if (!name) continue
    if (
      (method === 'documentSymbol' || matches(name)) &&
      (!query.owner || equal(owner, query.owner, fold)) &&
      (!query.parameter || parameter)
    )
      results.push(row(file, name, i, decl.index + decl[0].lastIndexOf(name)))
    parameter = false
  }
  return results
}

// A negative bit test skips a read. A positive test always requires checking the source.
function bit(name) {
  let hash = 0
  for (const c of name.toLowerCase()) hash = Math.imul(hash, 31) + c.charCodeAt(0)
  return hash & 2047
}
function remember(index, file, value) {
  if (!index.signatures || index.signatures.size >= 16384 || index.signatures.has(file)) return
  const bits = new Uint8Array(256)
  for (const token of value.matchAll(word)) {
    const n = bit(token[0])
    bits[n >> 3] |= 1 << (n & 7)
  }
  index.signatures.set(file, bits)
}

async function source(root, file, signal) {
  const full = await resolveFile(root, file, readable)
  return readFile(full, { encoding: 'utf8', signal })
}

export async function sourceLocations(ws, index, file, position, method, signal, live, contract) {
  const text = live ?? (await source(ws.root, file, signal))
  if (method === 'documentSymbol')
    return inFile(file, text, {}, method).map((r) => ({ name: r.label, range: r.range }))
  const query = context(file, text, position)
  if (!query) return []
  query.fold = /\.vb$/i.test(file)
  if (contract?.length) {
    query.name = contract.at(-1)
    if (contract.length === 2) query.contract = contract[0]
  }
  const needle = bit(query.name)
  const cross = /\.cs$/i.test(file)
  const reference = method === 'references'
  const paths = index.paths.filter((f) => {
    if (!readable.test(f) || (cross && /\.csx?$/i.test(f))) return false
    if (f === file || query.component) return true
    const bits = index.signatures?.get(f)
    return !bits || bits[needle >> 3] & (1 << (needle & 7))
  })
  const scope =
    query.component && !reference
      ? paths.filter((f) => /\.razor$/i.test(f) && stem(f) === query.name)
      : query.owner && !reference
        ? paths.filter((f) => stem(f) === query.owner)
        : paths
  const hits = []
  const scan = async (files) => {
    for (let i = 0; i < files.length; i += 8) {
      signal?.throwIfAborted()
      const groups = await Promise.all(
        files.slice(i, i + 8).map(async (f) => {
          if (
            (method === 'implementation' && !managed.test(f)) ||
            (cross && !reference && markup.test(f) && !query.component)
          )
            return []
          const epoch = index.signatures?.epoch
          const value =
            f === file
              ? text
              : await source(ws.root, f, signal).catch((error) => {
                  if (error.code === 'ENOENT') return null
                  throw error
                })
          if (value && f !== file && epoch === index.signatures?.epoch) remember(index, f, value)
          if (
            !value ||
            (!(query.fold || /\.vb$/i.test(f)
              ? value.toLowerCase().includes(query.name.toLowerCase())
              : value.includes(query.name)) &&
              !(query.component && stem(f) === query.name))
          )
            return []
          return inFile(f, value, query, method)
        }),
      )
      for (const group of groups) hits.push(...group)
      if (hits.length > 500) throw Error('More than 500 source matches. Choose a more specific symbol.')
    }
  }
  if (!reference && !query.component && !query.owner && !cross && method === 'definition') {
    const local = inFile(file, text, query, method)
    if (local.length) return local
  }
  if (!reference && !query.owner && !query.component && method === 'definition') {
    const named = scope.filter((f) => equal(stem(f), query.name, query.fold || /\.vb$/i.test(f)))
    if (named.length) {
      await scan(named)
      if (hits.length) return hits
    }
  }
  await scan(scope)
  if (!hits.length && !reference && query.owner)
    await scan(paths.filter((f) => !scope.includes(f) && managed.test(f)))
  return hits
}
