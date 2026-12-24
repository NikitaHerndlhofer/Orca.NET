import test from 'node:test'
import assert from 'node:assert/strict'
import { channel } from 'node:diagnostics_channel'
import { access, mkdtemp, rm, readdir, readFile, writeFile, realpath, stat } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import os from 'node:os'
import path from 'node:path'
import { Roslyn } from '../dist/csharp/worker.mjs'
import { dotnet, run } from '../src/worker/dotnet.mjs'

test('bundle fits Orca and resolves a framework overload without external tools or NuGet sources', { timeout: 60000 }, async t => {
  const bundle = fileURLToPath(new URL('../dist/csharp/',import.meta.url))
  const server = path.join(bundle,'server')
  for (const file of ['CSharpLanguageServer.dll','CSharpLanguageServer.deps.json','ICSharpCode.Decompiler.dll','Orca.Roslyn.dll'])
    await access(path.join(server,file))
  let bytes=0
  for (const file of await readdir(bundle,{recursive:true,withFileTypes:true}))
    if (file.isFile()) bytes+=(await stat(path.join(file.parentPath,file.name))).size
  assert.ok(bytes<=52428800, 'Bundle exceeds 50 MiB')
  const root=await realpath(await mkdtemp(path.join(os.tmpdir(),'private-runtime-')))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const env={NUGET_PACKAGES:path.join(root,'empty'),DOTNET_CLI_HOME:root}
  for(const [key,value] of Object.entries(env)) {
    const old=process.env[key]
    process.env[key]=value
    t.after(()=>{if(old===undefined)delete process.env[key];else process.env[key]=old})
  }
  await writeFile(path.join(root,'NuGet.Config'),'<configuration><packageSources><clear/></packageSources></configuration>')
  await writeFile(path.join(root,'Demo.csproj'),'<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><TargetFramework>net$(NETCoreAppMaximumVersion)</TargetFramework></PropertyGroup></Project>')
  const file=path.join(root,'Demo.cs'), uri=pathToFileURL(file).href
  const text='class Demo { void Print() => System.Console.WriteLine("Hello"); }'
  await writeFile(file,text)
  await run(dotnet(),['restore','Demo.csproj'],{cwd:root})
  const children=[]
  const track=({process:child})=>child.once('spawn',()=>children.push(child.spawnargs.slice(0,2)))
  channel('child_process').subscribe(track)
  t.after(()=>channel('child_process').unsubscribe(track))
  const session=new Roslyn({root,target:'Demo.csproj',toolDir:server})
  t.after(()=>session.stop())
  await session.sync(uri,text)
  const result=await session.sendRequest('orca/externalDefinition',{
    textDocument:{uri},position:{line:0,character:text.indexOf('WriteLine')+1},metadataOnly:true
  })
  assert.match(result.source,/Out\.WriteLine\(value\)/)
  assert.deepEqual(children,[[dotnet(),'exec']])
  assert.equal(await readFile(file,'utf8'),text)
})
