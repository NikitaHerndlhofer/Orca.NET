import assert from 'node:assert/strict'
import { cp, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { channel } from 'node:diagnostics_channel'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { dotnet, run } from '../src/worker/dotnet.mjs'

const root = await realpath(await mkdtemp(path.join(os.tmpdir(),'orca-nav-')))
const sides = process.argv.slice(2)
if (!sides.length) sides.push('dist/csharp')
const rounds = Number(process.env.ROUNDS || 1)
assert.ok(Number.isInteger(rounds) && rounds > 0)
const count = Number(process.env.FILES || 6000)
assert.ok(Number.isInteger(count) && count >= 0)
const trace = process.env.TRACE === '1'
const browser = await chromium.launch()
const log = (...args) => { if (trace) console.error(...args) }
if (trace) channel('child_process').subscribe(({process:child}) => {
  const start = performance.now()
  child.once('spawn',()=>log('spawn',child.spawnargs.slice(-1)[0].split('/').pop()))
  child.once('exit',()=>log('exit',child.spawnargs.slice(-1)[0].split('/').pop(),Math.round(performance.now()-start)))
})

async function fixture() {
  await cp(new URL('../tests/fixture/', import.meta.url), root, {recursive:true})
  for (let i=0; i<count; i+=50) {
    const folder = path.join(root,'Core','Group'+i)
    await mkdir(folder)
    await Promise.all(Array.from({length:Math.min(count-i,50)},(_,n)=>{
      const name = 'Invoice'+(i+n)
      return writeFile(path.join(folder,name+'.cs'), 'namespace Demo;\npublic class '+name+' {\n'+
        Array.from({length:16},(_,j)=>'  public int Field'+j+';').join('\n')+'\n}\n')
    }))
  }
  const large = Array.from({length:4000},(_,i)=>'  public int Value'+i+'() => '+i+';').join('\n')
  const caller = path.join(root,'App/Caller.cs')
  await writeFile(caller,(await readFile(caller,'utf8'))+'\npublic class Ledger {\n'+large+'\n}\n')
  await run(dotnet(),['restore','Greetings.slnx'],{cwd:root})
}

async function sample(side, round) {
  const dir = path.resolve(side)
  const moduleUrl = pathToFileURL(path.join(dir,'worker.mjs'))
  moduleUrl.searchParams.set('round', round)
  const {createWorker} = await import(moduleUrl)
  const panelHandlers = new Map(), errors = [], opened = []
  const ctrl = new AbortController()
  const context = await browser.newContext()
  context.setDefaultTimeout(90000)
  const stop = createWorker({
    log:message=>log(message),
    panels:{handle:(name,fn)=>panelHandlers.set(name,fn),post(){}},
    host:{call:async (name,input)=>{
      if(name === 'workspace.readContext') return {workspaceId:'demo'}
      if(name === 'workspace.list') return {workspaces:[{id:'demo',name:'Demo',path:root}]}
      if(name === 'editor.open') { opened.push(input.path); return {opened:true} }
      throw Error(name)
    }}
  })
  const result = {side,files:count+3}
  async function reader(file, method, phase) {
    const page = await context.newPage()
    const panel = {id:file,surface:'editor',document:{workspaceId:'demo',path:file}}
    page.on('pageerror',e=>errors.push(e.message))
    await page.exposeFunction('request',async (name,input)=>{
      const start = performance.now()
      const reply = await panelHandlers.get(name)(input,{panel,signal:ctrl.signal})
      if (reply.error) errors.push(reply.error)
      log(file,input.method||name,Math.round(performance.now()-start))
      return reply
    })
    await page.addInitScript(value=>{
      window.orca = {document:{session:async()=>({value,onReplace(){},dispose(){}})},plugin:{request:window.request,on(){}}}
    },await readFile(path.join(root,file),'utf8'))
    const start = performance.now()
    await page.goto('http://bench.test/index.html')
    await page.waitForFunction(()=>[...document.querySelectorAll('.cm-line span')].some(el=>
      el.textContent==='public' && getComputedStyle(el).color!==getComputedStyle(el.closest('.cm-line')).color))
    result[phase+'Syntax'] = performance.now()-start
    if (phase==='first' && await page.locator('#connect').textContent()==='Load Roslyn')
      await page.locator('#connect').click()
    await page.waitForFunction(name=>[...document.querySelectorAll('.cs-sem-method')].some(el=>el.textContent===name),method)
    result[phase+'Semantic'] = performance.now()-start
    return page
  }
  try {
    for (const [name,contentType] of [['index.html','text/html'],['bundle.js','text/javascript']]) {
      const body = await readFile(path.join(dir,'editor',name))
      await context.route('http://bench.test/'+name,route=>route.fulfill({contentType,body}))
    }
    const caller = await reader('App/Caller.cs','Greet','first')
    const symbol = caller.locator('.cs-sem-method').filter({hasText:/^Greet$/})
    const mod = process.platform==='darwin'?'Meta':'Control'
    for (const key of ['click','repeat']) {
      const start = performance.now()
      await symbol.click({modifiers:[mod]})
      const options = caller.getByRole('option')
      await caller.waitForFunction(()=>document.querySelectorAll('.peek [role="option"]').length===2)
      result[key] = performance.now()-start
      assert.equal(await options.count(),2)
      if(key==='click') await options.first().press('Escape')
      else await options.first().click()
      await caller.locator('.peek').waitFor({state:'detached'})
    }
    assert.deepEqual(opened,['Core/Greetings.cs'])
    const dest = await reader(opened[0],'Greet','destination')
    assert.equal(await dest.evaluate(()=>getSelection().toString()),'Greet')
    const scrolls = []
    for (let pass=0;pass<4;pass++) {
      const start = performance.now()
      await caller.evaluate(()=>{ const el=document.querySelector('.cm-scroller'); el.scrollTop=el.scrollHeight })
      await caller.waitForFunction(()=>[...document.querySelectorAll('.cs-sem-method')].some(el=>el.textContent==='Value3999'))
      scrolls.push(performance.now()-start)
      await caller.evaluate(()=>{ document.querySelector('.cm-scroller').scrollTop=0 })
      await caller.waitForFunction(()=>[...document.querySelectorAll('.cs-sem-method')].some(el=>el.textContent==='Greet'))
    }
    result.scroll = scrolls.shift()
    result.warmScroll = scrolls.sort((a,b)=>a-b)[1]
    assert.deepEqual(errors,[])
    return {...result,errors:errors.length}
  } finally {
    ctrl.abort()
    await context.close()
    stop()
  }
}
try {
  await fixture()
  for (let i=0;i<rounds;i++) for (const side of sides) {
    try {
      console.log(JSON.stringify({round:i+1,...await sample(side,i)}))
    } catch (error) {
      console.log(JSON.stringify({round:i+1,side,errors:1,message:error.message}))
      throw error
    }
  }
} finally {
  await browser.close()
  await rm(root,{recursive:true,force:true})
}
