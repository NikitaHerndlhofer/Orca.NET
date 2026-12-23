import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import test, { after } from 'node:test';
import textmate from 'vscode-textmate';
import oniguruma from 'vscode-oniguruma';

const require = createRequire(import.meta.url);
const root = new URL("../dist/csharp/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL('orca-plugin.json', root), 'utf8'));
const syntax = manifest.contributes.syntaxes[0];
const rawGrammar = JSON.parse(await readFile(new URL(syntax.path, root), 'utf8'));
const config = JSON.parse(await readFile(new URL(syntax.configuration, root), 'utf8'));
await oniguruma.loadWASM(await readFile(require.resolve('vscode-oniguruma/release/onig.wasm')));
const registry = new textmate.Registry({
  onigLib: Promise.resolve({
    createOnigScanner: patterns => new oniguruma.OnigScanner(patterns),
    createOnigString: value => new oniguruma.OnigString(value),
  }),
  loadGrammar: async scope => scope === syntax.scopeName ? rawGrammar : null,
});
after(() => registry.dispose());
const grammar = await registry.loadGrammar(syntax.scopeName);

function tokenize(source) {
  let state = textmate.INITIAL;
  return source.split(/\r?\n/).map(line => {
    const result = grammar.tokenizeLine(line, state, 50);
    assert.equal(result.stoppedEarly, false, `Tokenization timed out: ${line}`);
    state = result.ruleStack;
    return { line, tokens: result.tokens };
  });
}

function expectScope(row, text, scope) {
  const index = row.line.indexOf(text);
  assert.notEqual(index, -1, `Missing fixture text: ${text}`);
  const token = row.tokens.find(token => token.startIndex <= index && token.endIndex > index);
  assert.ok(token?.scopes.some(value => value.startsWith(scope)),
    `${text}: expected ${scope}, got ${token?.scopes.join(', ')}`);
}

test('the manifest exposes the C# file types alongside the trusted editor', () => {
  assert.equal(manifest.execution, 'trusted-worker');
  assert.equal(manifest.main, 'worker.mjs');
  assert.deepEqual(manifest.capabilities.map(c => c.kind), ['workspace:read', 'workspace:write']);
  assert.deepEqual(syntax.extensions, ['.cs', '.csx', '.cake']);
  assert.equal(rawGrammar.scopeName, syntax.scopeName);
});

test('C# comments and pairs keep angle brackets out of auto-closing comparisons', () => {
  assert.deepEqual(config.comments, { lineComment: '//', blockComment: ['/*', '*/'] });
  for (const [open, close] of [['{', '}'], ['[', ']'], ['(', ')']]) {
    assert.ok(config.brackets.some(pair => pair[0] === open && pair[1] === close));
    assert.ok(config.autoClosingPairs.some(pair => pair.open === open && pair.close === close));
  }
  assert.ok(!config.autoClosingPairs.some(pair => pair.open === '<'));
  for (const quote of ['"', "'"]) {
    assert.deepEqual(config.autoClosingPairs.find(pair => pair.open === quote)?.notIn,
      ['string', 'comment']);
  }
});

test('types, generic parameters and record declarations get C# scopes', () => {
  const rows = tokenize('public class Box<T> {}\npublic record Person(string Name);');
  expectScope(rows[0], 'class', 'storage.type');
  expectScope(rows[0], 'Box', 'entity.name.type.class');
  expectScope(rows[1], 'record', 'storage.type.record');
  expectScope(rows[1], 'Person', 'entity.name.type.class');
});

test('interpolated and verbatim strings preserve embedded expressions and backslashes', () => {
  const rows = tokenize('var greeting = $"Hello {name}";\nvar path = @"C:\\work\\src";');
  expectScope(rows[0], 'Hello', 'string');
  expectScope(rows[0], 'name', 'meta.embedded.interpolation');
  expectScope(rows[1], 'C:', 'string.quoted.double');
});

test('multiline raw strings end before the next statement', () => {
  const rows = tokenize('var json = """\n{"name": "C#"}\n""";\nint count = 42;');
  expectScope(rows[1], 'name', 'string');
  expectScope(rows[3], '42', 'constant.numeric');
  assert.ok(!rows[3].tokens.some(token => token.scopes.some(scope => scope.startsWith('string'))));
});

test('block comments end before code and script directives are recognized', () => {
  const rows = tokenize('/* start\nend */ int count = 42;\n#r "System.Xml"\n// done');
  expectScope(rows[0], 'start', 'comment.block');
  expectScope(rows[1], 'end', 'comment.block');
  expectScope(rows[1], '42', 'constant.numeric');
  expectScope(rows[2], '#', 'meta.preprocessor');
  expectScope(rows[3], 'done', 'comment.line');
});

test('the editor preview fixture tokenizes within Orca line limits', async () => {
  const source = await readFile(new URL('../examples/Preview.cs', import.meta.url), 'utf8');
  const rows = tokenize(source);
  assert.ok(rows.every(row => row.line.length <= 1000));
  expectScope(rows.find(row => row.line.includes('class Greeter')), 'Greeter', 'entity.name.type.class');
  expectScope(rows.find(row => row.line.includes('record Person')), 'record', 'storage.type.record');
});

test('review files have real token scopes in the packaged grammars', async () => {
  for (const [ext, source, needle, scope] of [
    ['.fs', 'let answer = 42', 'let', 'keyword.control'],
    ['.vb', 'Public Class Demo', 'Class', 'keyword.control'],
    ['.razor', '@page "/home"', '@page', 'keyword.control'],
    ['.cshtml', '<ProductCard Name="@Model.Name" />', 'ProductCard', 'entity.name.tag'],
    ['.razor', '@code { public int Value { get; set; } }', 'public', 'keyword.control'],
    ['.csproj', '<PackageReference Include="Lib" />', 'Include', 'entity.other.attribute-name'],
    ['.props', '<Version>$(Release)</Version>', '$(Release)', 'variable.other'],
    ['.xaml', '<TextBlock Text="{Binding Name}" />', 'Binding', 'variable.other'],
    ['.resx', '<data name="Title">', 'data', 'entity.name.tag'],
    ['.slnx', '<Solution>', 'Solution', 'entity.name.tag'],
    ['.sln', 'Project("guid")', 'Project', 'keyword.control'],
    ['.slnf', '{"solution": {}}', 'solution', 'support.type'],
    ['.editorconfig', 'dotnet_diagnostic.CS0169.severity = error', 'error', 'constant.language'],
  ]) {
    const entry = manifest.contributes.syntaxes.find(s => s.extensions.includes(ext))
    const raw = JSON.parse(await readFile(new URL(entry.path, root), 'utf8'))
    const language = await registry.addGrammar(raw)
    expectScope({line: source, tokens: language.tokenizeLine(source).tokens}, needle, scope)
  }
})
