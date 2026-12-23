import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile, realpath, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright-core'
import { createWorker } from '../dist/csharp/worker.mjs'

const files = {
  'Page.razor': '@page "/demo"\n<Card Title="@Name" />',
  'Card.razor': '<strong>@Title</strong>\n@code {\n  [Parameter] public string Title { get; set; }\n}',
  'Panel.xaml': '<Grid x:DataType="vm:PanelViewModel">\n<TextBlock Text="{Binding Caption}" />\n</Grid>',
  'PanelViewModel.cs': 'class PanelViewModel {\n    public string Caption { get; set; }\n}',
  'Unrelated.cs': 'class Other {\n    public string Caption { get; set; }\n}',
  'Logic.fs': 'module Logic\nlet doubleIt x = x * 2\nlet answer = doubleIt 21',
  'Client.vb':
    'Public Class Client\n  Sub Show()\n    Dim result = Logic.doubleIt(42)\n    Display()\n  End Sub\n  Public Sub Display()\n  End Sub\nEnd Class',
}
test('mixed readers navigate typed markup, local declarations and cross-language references without Roslyn', async (t) => {
  const root = await realpath(await mkdtemp(path.join(os.tmpdir(), 'orca-mixed-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  for (const [file, text] of Object.entries(files)) await writeFile(path.join(root, file), text)
  const handlers = new Map(),
    opened = [],
    errors = []
  const stop = createWorker(
    {
      panels: { handle: (name, fn) => handlers.set(name, fn), post() {} },
      host: {
        call: async (name, input) => {
          if (name === 'workspace.list') return { workspaces: [{ id: 'demo', path: root }] }
          if (name === 'workspace.readContext') return { workspaceId: 'demo' }
          if (name === 'editor.open') {
            opened.push(input.path)
            return { opened: true }
          }
          throw Error(name)
        },
      },
    },
    undefined,
    () => {
      throw Error('unexpected language server')
    },
  )
  t.after(stop)
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const base = new URL('../dist/csharp/', import.meta.url)
  const manifest = JSON.parse(await readFile(new URL('orca-plugin.json', base)))
  const mod = process.platform === 'darwin' ? 'Meta' : 'Control'
  async function tab(file, early = false) {
    const entry = manifest.contributes.customEditors.find((e) => e.extensions.includes(path.extname(file))).entry
    const page = await browser.newPage()
    page.setDefaultTimeout(5000)
    page.on('pageerror', (error) => errors.push(error.message))
    const panel = { id: file, surface: 'editor', document: { workspaceId: 'demo', path: file } }
    await page.exposeFunction('worker', async (name, input) => {
      const reply = await handlers.get(name)(input, { panel })
      if (reply.error) errors.push(reply.error)
      return reply
    })
    await page.addInitScript((value) => {
      window.orca = {
        document: { session: async () => ({ value, onReplace() {}, dispose() {} }) },
        plugin: { request: window.worker, on() {} },
      }
    }, files[file])
    let resume
    const gate = new Promise(resolve => { resume = resolve })
    for (const asset of [entry, 'editor/languages.js']) {
      const body = await readFile(new URL(asset, base))
      await page.route('http://mixed.test/' + asset, async r => {
        if (early && asset!==entry) await gate
        await r.fulfill({ body, contentType: asset === entry ? 'text/html' : 'text/javascript' })
      })
    }
    await page.goto('http://mixed.test/' + entry,{waitUntil:'commit'})
    if (early) {
      try {
        await page.locator('#first-screen span').filter({hasText:'<Card'}).click({modifiers:[mod]})
        assert.ok(await page.evaluate(()=>window.readerJump?.offset > 0))
      } finally { resume() }
    }
    await page.locator('#crumbs').filter({ hasText: file }).waitFor()
    return page
  }
  async function click(page, name, last = false, shortcut = null) {
    const point = await page.locator('.cm-content').evaluate(
      (el, { name, last }) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
        const positions = []
        while (walker.nextNode()) {
          const at = walker.currentNode.data.indexOf(name)
          if (at === -1) continue
          const range = document.createRange()
          range.setStart(walker.currentNode, at)
          range.setEnd(walker.currentNode, at + name.length)
          const r = range.getBoundingClientRect()
          positions.push([r.x + r.width / 2, r.y + r.height / 2])
        }
        return positions.at(last ? -1 : 0)
      },
      { name, last },
    )
    assert.ok(point, name)
    if (!shortcut) await page.keyboard.down(mod)
    await page.mouse.click(...point)
    if (!shortcut) await page.keyboard.up(mod)
    else await page.locator('.cm-content').press(shortcut)
  }
  const page = await tab('Page.razor',true)
  await page.waitForFunction(() => document.querySelector('#status').textContent === '')
  assert.equal(opened.at(-1), 'Card.razor')
  await click(page, 'Title')
  await page.waitForFunction(() => document.querySelector('#status').textContent === '')
  assert.deepEqual(opened, ['Card.razor', 'Card.razor'])
  const card = await tab('Card.razor')
  await card.waitForFunction(() => getSelection().toString() === 'Title')
  const xaml = await tab('Panel.xaml')
  await click(xaml, 'Caption')
  await xaml.waitForFunction(() => document.querySelector('#status').textContent === '')
  assert.equal(opened.at(-1), 'PanelViewModel.cs')
  const vb = await tab('Client.vb')
  await click(vb, 'Display', false, mod + '+b')
  await vb.waitForFunction(() => getSelection().toString() === 'Display')
  await click(vb, 'doubleIt', false, mod + '+b')
  await vb.waitForFunction(() => document.querySelector('#status').textContent === '')
  assert.equal(opened.at(-1), 'Logic.fs')
  const fs = await tab('Logic.fs')
  await fs.waitForFunction(() => getSelection().toString() === 'doubleIt')
  await click(fs, 'doubleIt', true, 'Shift+F12')
  await fs.getByRole('group', { name: 'Client.vb' }).waitFor()
  assert.deepEqual(errors, [])
})

test('a workspace edit invalidates negative cross-file lookups', async (t) => {
  const { workspaceIndex } = await import('../src/worker/search.mjs')
  const { sourceLocations } = await import('../src/worker/source-navigation.mjs')
  const root = await realpath(await mkdtemp(path.join(os.tmpdir(), 'dotnet-watch-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  await writeFile(path.join(root, 'Logic.fs'), 'module Logic\nlet value = 2')
  await writeFile(path.join(root, 'Consumer.vb'), 'Class Consumer\nEnd Class')
  const cache = workspaceIndex(root)
  t.after(() => cache.close())
  const references = async () =>
    sourceLocations({ root }, await cache.read(), 'Logic.fs', { line: 1, character: 6 }, 'references')
  assert.equal((await references()).length, 1)
  assert.equal((await references()).length, 1)
  await writeFile(path.join(root, 'Consumer.vb'), 'Class Consumer\nDim result = Logic.VALUE\nEnd Class')
  for (let i = 0; i < 100; i++) {
    if ((await references()).length === 2) return
    await new Promise((resolve) => setTimeout(resolve, 30))
  }
  assert.fail('the new VB reference was not visible')
})

test(
  'Roslyn identifies the C# interface before adding F# and VB implementation candidates',
  { timeout: 90000 },
  async (t) => {
    const { cp } = await import('node:fs/promises')
    const { dotnet, run } = await import('../src/worker/dotnet.mjs')
    const { fileHint } = await import('../src/file-hint.mjs')
    const root = await realpath(await mkdtemp(path.join(os.tmpdir(), 'dotnet-contract-')))
    t.after(() => rm(root, { recursive: true, force: true }))
    await cp(new URL('./fixture/', import.meta.url), root, { recursive: true })
    await writeFile(
      path.join(root, 'More.fs'),
      [
        'open Demo',
        'type More() =',
        '  interface IGreeting with',
        '    member _.Greet name = name',
        'type Unrelated() =',
        '  member _.Greet name = name',
      ].join('\n'),
    )
    await writeFile(
      path.join(root, 'More.vb'),
      [
        'Class More',
        '  Implements Demo.IGreeting',
        '  Public Function Say(name As String) As String Implements Demo.IGreeting.Greet',
        '    Return name',
        '  End Function',
        'End Class',
      ].join('\n'),
    )
    await run(dotnet(), ['restore', 'Greetings.slnx'], { cwd: root })
    const handlers = new Map()
    const stop = createWorker({
      log() {},
      panels: { handle: (name, fn) => handlers.set(name, fn), post() {} },
      host: {
        call: async (name) =>
          name === 'workspace.list' ? { workspaces: [{ id: 'demo', path: root }] } : { workspaceId: 'demo' },
      },
    })
    t.after(stop)
    const file = 'App/Caller.cs',
      panel = { id: file, surface: 'editor', document: { workspaceId: 'demo', path: file } }
    const call = async (name, input) => {
      const reply = await handlers.get(name)(input, { panel, signal: AbortSignal.timeout(60000) })
      assert.equal(reply.error, undefined)
      return reply.value
    }
    const text = await readFile(path.join(root, file), 'utf8')
    const hint = fileHint(text)
    assert.equal(await call('prepare', hint), true)
    await call('autoBind', hint)
    await call('sync', { revision: 1, text, part: 0, last: true })
    const position = { line: 4, character: text.split('\n')[4].indexOf('Greet(') + 1 }
    const rows = await call('feature', { revision: 1, method: 'implementation', params: { position } })
    assert.deepEqual(rows.map((r) => [r.path, r.range.start.line]).sort(), [
      ['Core/Greetings.cs', 4],
      ['Core/Greetings.cs', 9],
      ['More.fs', 3],
      ['More.vb', 2],
    ])
  },
)

test('XAML templates use their own data type and restore the outer type after closing', async t=>{
  const {sourceLocations}=await import('../src/worker/source-navigation.mjs')
  const root=await realpath(await mkdtemp(path.join(os.tmpdir(),'xaml-scope-')))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const text='<Page x:DataType="vm:Outer">\n<DataTemplate x:DataType="vm:Inner">\n<Label Text="{Binding Name}" />\n</DataTemplate>\n<Label Text="{Binding Name}" />\n</Page>'
  const paths=['Page.xaml','Outer.cs','Inner.cs']
  for (const file of paths.slice(1)) await writeFile(path.join(root,file),'class '+file.split('.')[0]+' {\npublic string Name { get; set; }\n}')
  for(const [line,expected] of [[2,'Inner.cs'],[4,'Outer.cs']]){
    const result=await sourceLocations({root},{paths},paths[0],{line,character:24},'definition',undefined,text)
    assert.deepEqual(result.map(r=>r.path),[expected])
  }
})
