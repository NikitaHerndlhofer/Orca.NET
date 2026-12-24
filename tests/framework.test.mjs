import test from 'node:test'
import assert from 'node:assert/strict'
import { cp, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createWorker } from '../dist/csharp/worker.mjs'
import { fileHint } from '../src/file-hint.mjs'
import { run, dotnet } from '../src/worker/dotnet.mjs'

test('framework and local navigation survive an unbuilt analyzer', {timeout:90000}, async t => {
  const root = await realpath(await mkdtemp(path.join(os.tmpdir(),'dotnet-framework-')))
  t.after(()=>rm(root,{recursive:true,force:true}))
  await cp(new URL('./fixture/',import.meta.url),root,{recursive:true})
  const project=path.join(root,'Core/Core.csproj')
  await writeFile(project,(await readFile(project,'utf8')).replace('</Project>',
    '<ItemGroup><Analyzer Include="Missing.dll" /></ItemGroup></Project>'))
  const file='App/Caller.cs'
  const lines=['using System;', 'using System.Collections.Generic;', 'using System.Threading.Tasks;',
    'class Sample { List<string> names = new(); Task Run() { Console.WriteLine("Hi"); return Task.CompletedTask; } }',
    'class Child : Sample {}']
  const text=lines.join('\n')
  await writeFile(path.join(root,file),text)
  await run(dotnet(),['restore','Greetings.slnx'],{cwd:root})
  const handlers=new Map()
  const logs=[]
  const stop=createWorker({log:line=>logs.push(line),panels:{handle:(name,fn)=>handlers.set(name,fn),post(){}},
    host:{call:async method=>method==='workspace.list'?{workspaces:[{id:'demo',path:root}]}:{workspaceId:'demo'}}})
  t.after(stop)
  const panel={id:file,surface:'editor',document:{workspaceId:'demo',path:file}}
  const call=async(name,input)=>{
    const reply=await handlers.get(name)(input,{panel,signal:AbortSignal.timeout(60000)})
    assert.equal(reply.error,undefined)
    return reply.value
  }
  const hint=fileHint(text)
  await call('prepare',hint)
  await call('autoBind',hint)
  await call('sync',{revision:1,text,part:0,last:true})
  async function lookup(name,method='implementation',preferExternal=true){
    const params={position:{line:3,character:lines[3].indexOf(name)+1},preferExternal,context:{includeDeclaration:true}}
    const result=await call('feature',{revision:1,method,params})
    if(!result.transfer)return result
    let value=''
    while(value.length<result.length)value+=await call('resultPart',{method,token:result.transfer,offset:value.length})
    return JSON.parse(value)
  }
  await t.test('class implementations',async()=>{
    const rows=await lookup('Sample')
    assert.ok(rows.some(r=>r.path===file&&r.range.start.line===4))
  })
  await t.test('references',async()=>{
    const rows=await lookup('Sample','references',false)
    assert.ok(rows.some(r=>r.path===file&&r.range.start.line===4))
  })
  for(const [name,token,body] of [['List','List',/class List<T>/],['string','String',/class String/],
    ['Task','Task',/class Task/],['WriteLine','WriteLine',/WriteLine\(string\?? value\)/]]){
    await t.test(name,async()=>{
      const [doc]=await lookup(name)
      assert.match(doc.path,/decompiled/i)
      assert.match(doc.source,body)
      const {start,end}=doc.range
      assert.equal(doc.source.split('\n')[start.line].slice(start.character,end.character),token)
      assert.ok(doc.source.includes('{'))
      if(name==='List') assert.match(doc.source,/_items/)
      if(name==='WriteLine') assert.match(doc.source,/Out\.WriteLine\(value\)/)
      assert.doesNotMatch(doc.source,/throw null;/)
      assert.deepEqual((await lookup(name,'definition'))[0],doc)
    })
  }
  assert.ok(logs.some(line=>line.includes('framework decompiled')))
  assert.ok(logs.some(line=>line.includes('missing-analyzers')))
  assert.ok(logs.some(line=>/implementation \d+ms/.test(line)))
  assert.ok(logs.some(line=>line.includes('workspace loaded')))
  assert.doesNotMatch(logs.join('\n'),/Caller.cs|Greetings.slnx|Missing.dll|Sample|WriteLine|nav-check|dotnet-framework|\/Users\//)
})
