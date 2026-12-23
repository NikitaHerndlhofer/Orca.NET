// Self-contained TextMate patterns for the non-C# files in a .NET review.
import { writeFile } from 'node:fs/promises'
const match = (name, match) => ({name, match})
const span = (name, begin, end, patterns = []) => ({name, begin, end, patterns})
const raw = String.raw
const entity = match('constant.character.entity.xml', '&[#a-zA-Z0-9]+;')
const binding = match('variable.other.binding', raw`\$\([^)]+\)|@\([^)]+\)|\{[^{}]+\}`)
const comment = span('comment.block.xml','<!--','-->')
const tag = span('meta.tag.xml','</?(?=[\\w:])','/?>',[
  match('entity.other.attribute-name.xml',raw`[@:\w.-]+(?=\s*=)`),
  match('entity.name.tag.xml',raw`[\w:.-]+`),
  span('string.quoted.double.xml','"','"',[binding,entity]),
  span('string.quoted.single.xml',"'","'",[binding,entity]),
])
const xml = [comment,span('meta.preprocessor.xml','<\\?','\\?>'),span('string.unquoted.cdata','<!\\[CDATA\\[','\\]\\]>'),tag,binding,entity]
const cs = [
  span('comment.block.cs','/\\*','\\*/'),match('comment.line.double-slash.cs','//.*$'),
  span('string.quoted.double.cs','"','"',[match('constant.character.escape.cs',raw`\\.`)]),
  match('keyword.control.cs',raw`\b(?:public|private|protected|class|void|new|string|int|bool|var|if|else|for|foreach|in|return|async|await|Task|get|set|true|false|null)\b`),
  match('entity.name.type.cs',raw`\b[A-Z]\w*`),match('constant.numeric.cs',raw`\b\d+\b`),
]
const razor = [
  span('comment.block.razor','@\\*','\\*@'),
  span('meta.block.razor',raw`(@(?:code|functions)\b\s*|@)(\{)`,'}',[{include:'#block'},...cs]),
  span('meta.directive.razor',raw`(?=@(?:page|model|using|inject|inherits|implements|namespace|attribute|layout|typeparam|rendermode|section|addTagHelper)\b)`,'$',[
    match('keyword.control.razor','@\\w+'), ...cs]),
  match('keyword.control.razor','@(?:if|else|foreach|for|switch|while|await)\\b'),
  match('variable.other.razor',raw`@[\w.]+`),comment,tag,entity,
]
const sln = [match('comment.line.number-sign','#.*'),match('keyword.control.sln',raw`\b(?:Project|EndProject|Global|EndGlobal|GlobalSection|EndGlobalSection|ProjectSection|EndProjectSection|preSolution|postSolution)\b`),
  match('constant.other.guid',raw`\{[a-fA-F0-9-]{36}\}`),span('string.quoted.double','"','"')]
const json = [
  match('comment.line.double-slash', '//.*$'), span('comment.block', '/\\*', '\\*/'),
  match('support.type.property-name.json',raw`"(?:[^"\\]|\\.)*"(?=\s*:)`),
  span('string.quoted.double.json','"','"',[match('constant.character.escape.json',raw`\\.`)]),
  match('constant.language.json',raw`\b(?:true|false|null)\b`),
  match('constant.numeric.json',raw`-?\b\d+(?:\.\d+)?(?:[Ee][-+]?\d+)?\b`),
]
const entries = [
  ['fsharp','F#','source.fsharp','.fs .fsi .fsx',[
    span('comment.block.fsharp',raw`\(\*`,raw`\*\)`), match('comment.line.fsharp','//.*$'),
    span('string.quoted.triple.fsharp','"""','"""'),span('string.quoted.double.fsharp','"','"',[match('constant.character.escape.fsharp',raw`\\.`)]),
    match('keyword.control.fsharp',raw`\b(?:namespace|open|module|let|rec|type|member|val|abstract|override|static|mutable|if|then|else|match|with|function|fun|interface|inherit|new|do|for|in|yield|return|try|finally|use|and|of|as|true|false|null)\b`),
    match('entity.name.type.fsharp',raw`\b[A-Z]\w*`),match('constant.numeric.fsharp',raw`\b\d+\b`),
  ]],
  ['visual-basic','Visual Basic','source.vbnet','.vb',[
    match('comment.line.vb', "'.*$"),span('string.quoted.double.vb','"','"',[match('constant.character.escape.vb','""')]),
    match('keyword.control.vb',raw`(?i)\b(?:Class|End|Sub|Function|Property|Interface|Implements|Inherits|Module|Imports|Namespace|Partial|Public|Private|Protected|Friend|Shared|Dim|As|New|String|Integer|Boolean|If|Then|Else|Return|For|Each|In|Next|True|False|Nothing|Get|Set|ByVal|ByRef|Async|Await|Overrides|Enum|Structure)\b`),
    match('constant.numeric.vb',raw`\b\d+\b`),
  ]],
  ['solution-filter','Solution Filter','source.json.slnf','.slnf',json],
  ['editorconfig','EditorConfig','source.editorconfig','.editorconfig',[
    match('comment.line', '^[ \\t]*[#;].*$'),match('entity.name.section', '^\\[.*\\]'),
    match('variable.other',raw`[\w.-]+(?=\s*=)`),match('constant.language',raw`\b(true|false|warning|error|suggestion|silent|none)\b`),
  ]],
  ['dotnet-xml','.NET XML','text.xml.dotnet','.csproj .fsproj .vbproj .props .targets .slnx .xaml .axaml .resx .config .nuspec .pubxml .runsettings .filters .proj .vsixmanifest',xml],
  ['razor','Razor','text.html.razor','.razor .cshtml',razor],
  ['solution','Visual Studio Solution','source.sln','.sln',sln],
]
export const contributions = []
for (const [id,title,scopeName,extensions,patterns] of entries) {
  const grammar = {scopeName,patterns}
  if (id === 'razor') grammar.repository = {block:span('meta.block.cs','\\{','\\}',[{include:'#block'}, ...cs])}
  const path = 'syntaxes/' + id + '.tmLanguage.json'
  await writeFile(path,JSON.stringify(grammar,null,2)+'\n')
  contributions.push({id,title,scopeName,path,extensions:extensions.split(' ')})
}
