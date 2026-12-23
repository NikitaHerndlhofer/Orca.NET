import { StreamLanguage } from '@codemirror/language'
import { fSharp } from '@codemirror/legacy-modes/mode/mllike'
import { vb } from '@codemirror/legacy-modes/mode/vb'
import { xml } from '@codemirror/legacy-modes/mode/xml'
import { csharp } from '@codemirror/legacy-modes/mode/clike'

const razor = {
  startState: () => ({
    html: xml.startState(),
    cs: csharp.startState(4),
    depth: 0,
    directive: false,
    comment: false,
  }),
  copyState: (state) => ({ ...state, html: { ...state.html }, cs: { ...state.cs } }),
  token(stream, state) {
    if (stream.sol()) state.directive = false
    if (state.comment || stream.match('@*')) {
      state.comment = !stream.skipTo('*@')
      if (state.comment) stream.skipToEnd()
      else stream.pos += 2
      return 'comment'
    }
    if (state.depth || state.directive) {
      const style = csharp.token(stream, state.cs)
      if (stream.current() === '{') state.depth++
      if (stream.current() === '}') state.depth = Math.max(0, state.depth - 1)
      return style
    }
    if (
      stream.match(
        /^@(?:code|functions|page|model|using|inject|inherits|implements|namespace|attribute|layout|typeparam|rendermode|section)\b/,
      )
    ) {
      state.directive = true
      return 'keyword'
    }
    if (stream.match('@{')) {
      state.depth = 1
      return 'keyword'
    }
    if (stream.match(/^@[\w.]+/)) return 'variableName'
    return xml.token(stream, state.html)
  },
}
const language = document.body.dataset.language
export const csharpLanguage = StreamLanguage.define({ fs: fSharp, vb, razor, xaml: xml }[language])
