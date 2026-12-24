import test from 'node:test'
import assert from 'node:assert/strict'
import { cp, mkdtemp, readFile, realpath, rm } from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { chromium } from 'playwright-core'
import { createWorker } from '../dist/csharp/worker.mjs'
import { dotnet, run } from '../src/worker/dotnet.mjs'

test('read-only C# reader navigates a two-project solution using clicks and shortcuts', {timeout:60000}, async t => {
  const root = await realpath(await mkdtemp(path.join(os.tmpdir(), 'navigation-')))
  t.after(() => rm(root, {recursive:true,force:true}))
  await cp(new URL('./fixture/',import.meta.url),root,{recursive:true,filter:f=>!['bin','obj'].includes(path.basename(f))})
  await run(dotnet(),['restore','Greetings.slnx'],{cwd:root})
  const manifest = JSON.parse(await readFile(new URL('../dist/csharp/orca-plugin.json',import.meta.url)))
  assert.equal(manifest.contributes.panels, undefined)
  const handlers = new Map(), opened = [], errors = []
  const stop = createWorker({
    panels:{ handle:(name,fn)=>handlers.set(name,fn), post(){} },
    host:{call:async (method,input)=>{
      if (method === 'workspace.readContext') return {workspaceId:'ws'}
      if (method === 'workspace.list') return {workspaces:[{id:'ws',name:'Demo',path:root}]}
      if (method === 'editor.open') { opened.push(input.path); return {opened:true} }
      throw Error(method)
    }}
  })
  t.after(stop)
  for (const name of ['reviewStart','problems','startTask','completionInfo','rename','debugStatus'])
    assert.equal(handlers.has(name),false)
  const browser = await chromium.launch()
  t.after(()=>browser.close())
  const page = await browser.newPage()
  page.setDefaultTimeout(14000)
  page.on('pageerror', e=>errors.push(e.message))
  const file = 'App/Caller.cs'
  const controller = new AbortController()
  t.after(()=>controller.abort())
  const panel = {id:'caller',surface:'editor',document:{workspaceId:'ws',path:file}}
  const lookups = []
  await page.exposeFunction('worker',async (name,input)=>{
    if (name === 'feature' && ['implementation', 'definition'].includes(input.method))
      lookups.push([input.method, input.params.position])
    const reply = await handlers.get(name)(input,{panel,signal:controller.signal})
    if (reply.error) errors.push(reply.error)
    return reply
  })
  await page.addInitScript(value=>{
    window.orca = {
      document:{session:async()=>({value,onReplace(fn){window.replace=fn},dispose(){}})},
      plugin:{request:window.worker,on(){}},
    }
  },await readFile(path.join(root,file),'utf8'))
  const origin = 'http://reader.test/'
  for (const [fileName, contentType] of [['index.html','text/html'],['bundle.js','text/javascript']]) {
    const body = await readFile(new URL('../dist/csharp/editor/' + fileName,import.meta.url))
    await page.route(origin + fileName, route=>route.fulfill({contentType,body}))
  }
  await page.goto(origin+'index.html')
  const editor = page.locator('.cm-content')
  await editor.waitFor()
  assert.equal(await editor.getAttribute('contenteditable'),'false')
  const mod = process.platform === 'darwin' ? 'Meta' : 'Control'
  assert.equal(await page.locator('#connect').textContent(),'Load Roslyn')
  assert.equal(await page.locator('.cs-sem-method').count(),0)
  await page.locator('#connect').click()
  const symbol = page.locator('.cs-sem-method').filter({hasText:/^Greet$/})
  await symbol.click({modifiers:[mod]})
  const results = page.getByRole('option')
  await results.nth(1).waitFor()
  assert.equal(await results.count(),2)
  await results.first().press('ArrowDown')
  await page.locator('.peek mark').filter({hasText:'Greet'}).waitFor()
  assert.equal(await results.nth(1).getAttribute('aria-selected'),'true')
  if (process.env.ORCA_VERIFY_DIR)
    await page.screenshot({path:path.join(process.env.ORCA_VERIFY_DIR,'implementations.png')})
  await results.nth(1).press('Enter')
  await page.locator('.peek').waitFor({state:'detached'})
  assert.deepEqual(opened,['Core/Greetings.cs'])
  await symbol.click({button:'right'})
  assert.deepEqual(await page.locator('#commands kbd').allTextContents(),['F12','Shift+F12'])
  await page.getByRole('menuitem',{name:'Go to Implementation'}).click()
  await results.nth(1).waitFor()
  await results.first().press('Escape')
  await editor.press('F12')
  await page.waitForFunction(()=>document.querySelector('#status').textContent === '')
  await editor.press('Shift+F12')
  await results.first().waitFor()
  assert.equal(opened.at(-1),'Core/IGreeting.cs')
  await results.first().press('Escape')
  await symbol.click({button:'right'})
  await page.getByRole('menuitem',{name:'Peek Definition'}).click()
  await page.getByRole('listbox',{name:'Peek Definition'}).waitFor()
  await page.locator('.peek mark').filter({hasText:'Greet'}).waitFor()
  await results.first().press('Escape')
  await page.locator('#actions').click()
  await page.getByRole('menuitem',{name:'Go to Symbol in File…'}).click()
  const filter = page.getByRole('textbox',{name:'Filter symbols in this file'})
  await filter.fill('Run')
  await page.locator('#items button').filter({hasText:'Run'}).waitFor()
  await filter.press('Enter')
  await page.waitForFunction(()=>getSelection().toString()==='Run')
  await page.getByRole('button',{name:'Quick Open'}).click()
  const quick = page.getByRole('combobox')
  await quick.fill('#Greet')
  await results.filter({hasText:'IGreeting.Greet'}).waitFor()
  if (process.env.ORCA_VERIFY_DIR)
    await page.screenshot({path:path.join(process.env.ORCA_VERIFY_DIR,'symbols.png')})
  await quick.press('Escape')
  await quick.waitFor({state:'detached'})
  // A parameter has a declaration but no implementation.
  const parameters = page.locator('.cs-sem-parameter').filter({hasText:/^service$/})
  await parameters.nth(1).click({modifiers:[mod]})
  await page.waitForFunction(()=>getSelection().toString() === 'service')
  assert.deepEqual(lookups.slice(-2).map(([method])=>method),['implementation','definition'])
  assert.deepEqual(lookups.at(-1)[1],lookups.at(-2)[1])
  await page.locator('#actions').click()
  assert.deepEqual(await page.getByRole('menuitem').evaluateAll(items=>items.map(item=>item.firstChild.textContent)),
    ['Go to Definition','Go to Implementation','Find References','Peek Definition','Quick Open…','Go to Symbol in File…','Change connected file…'])
  await page.locator('#actions').click()
  const original = await readFile(path.join(root,file),'utf8')
  await t.test('Cmd-click opens the matching framework overload and Escape returns to the caller', async () => {
    const example = original + '\nclass Printer { void Print() => System.Console.WriteLine("Hi"); }'
    await page.evaluate(text=>window.replace(text),example)
    const method = page.locator('#editor .cs-sem-method').filter({hasText:/^WriteLine$/})
    await method.click({modifiers:[mod]})
    const dialog = page.locator('#external-definition')
    await dialog.waitFor()
    assert.match(await dialog.locator('h2').textContent(),/System.Console.*Decompiled/)
    const source = dialog.locator('.cm-content')
    assert.match(await source.innerText(), /Out\.WriteLine\(value\)/)
    assert.equal(await source.getAttribute('contenteditable'),'false')
    await source.press('Escape')
    await dialog.waitFor({state:'hidden'})
    await source.waitFor({state:'detached'})
    assert.equal(await editor.evaluate(el=>el===document.activeElement),true)
    assert.match(await editor.innerText(), /System.Console.WriteLine/)
  })
  const large = original + '\nclass Tail {\n' +
    Array.from({length:1500},(_,i)=>'  int Field'+i+';').join('\n') +
    '\n  void LastMethod() {}\n}'
  await page.evaluate(text=>window.replace(text),large)
  const scrollToEnd = () => page.evaluate(()=>{
    const scroller = document.querySelector('.cm-scroller')
    scroller.scrollTop = scroller.scrollHeight
  })
  await scrollToEnd()
  await page.locator('.cs-sem-method').filter({hasText:/^LastMethod$/}).waitFor()
  await page.evaluate(text=>window.replace(text),large.replace('LastMethod','NewMethod'))
  await scrollToEnd()
  await page.locator('.cs-sem-method').filter({hasText:/^NewMethod$/}).waitFor()
  await page.evaluate(()=>{document.querySelector('.cm-scroller').scrollTop=0})
  await symbol.waitFor()
  assert.deepEqual(errors,[])
})
