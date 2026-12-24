// Show the visible source while the full parser and keyboard bindings load.
window.readerSession = orca.document.session()
window.readerSession
  .then((session) => {
    const box = document.getElementById('first-screen')
    if (!box) return
    const lang = document.body.dataset.language
    const xml = lang === 'xaml' || lang === 'razor'
    const vb = lang === 'vb'
    const words = xml
      ? /<!--[\s\S]*?(?:-->|$)|@\*[\s\S]*?(?:\*@|$)|"[^"]*"|'[^']*'|<\/?[\w.:_-]+|@[\w.]+|[\w:-]+(?=\s*=)/g
      : vb
        ? /'.*|"(?:[^"]|"")*"|\b(?:Class|End|Sub|Function|Public|Private|Imports|Namespace|As|Dim|String|Integer|If|Then|Else|Return|Property|New|Module|Interface)\b|\b\d+\b/gi
        : /\/\/.*|\/\*[\s\S]*?(?:\*\/|$)|"""[\s\S]*?(?:"""|$)|"(?:[^"\\\n]|\\.)*"|\b(?:namespace|using|open|module|let|type|member|class|record|struct|interface|public|private|internal|static|sealed|override|void|new|int|bool|string|var|async|await|return|if|else|foreach|in|true|false|null)\b|\b[A-Z]\w*|\b\d+\b/g
    const max = Math.min(100, Math.ceil(innerHeight / 18))
    const text = session.value.slice(0, 16384).replace(/\r\n?/g, '\n').split('\n', max).join('\n')
    const fragment = document.createDocumentFragment()
    let offset = 0
    for (const match of text.matchAll(words)) {
      const token = match[0],
        first = token[0]
      fragment.append(text.slice(offset, match.index))
      const span = document.createElement('span')
      const color =
        first === '/' || (vb && first === "'") || token.startsWith('<!--') || token.startsWith('@*')
          ? 'comment'
          : first === '"' || first === "'"
            ? 'string'
            : /\d/.test(first)
              ? 'number'
              : first === '<' || (!vb && /[A-Z]/.test(first))
                ? 'type'
                : 'keyword'
      span.style.color = 'var(--' + color + ')'
      span.textContent = token
      fragment.append(span)
      offset = match.index + token.length
    }
    fragment.append(text.slice(offset))
    box.append(fragment)
    box.onmousedown = (e) => {
      if (e.button !== 0 || e.altKey || !(navigator.platform.includes('Mac') ? e.metaKey : e.ctrlKey)) return
      const point = document.caretPositionFromPoint(e.clientX, e.clientY)
      if (!point || !box.contains(point.offsetNode)) return
      const range = document.createRange()
      range.selectNodeContents(box)
      range.setEnd(point.offsetNode, point.offset)
      window.readerJump = {
        offset: range.toString().length,
        shift: e.shiftKey,
        text: session.value,
      }
      e.preventDefault()
    }
  })
  .catch((error) => {
    document.getElementById('status').textContent = error.message
  })
