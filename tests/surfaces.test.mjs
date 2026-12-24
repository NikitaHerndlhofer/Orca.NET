import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, realpath, readFile, rm, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { chromium } from 'playwright-core'
import { createWorker } from '../dist/csharp/worker.mjs'

const assets = new URL('../dist/csharp/', import.meta.url)
const manifest = JSON.parse(await readFile(new URL('orca-plugin.json', assets)))
const proof = process.env.ORCA_VERIFY_DIR
const samples = [
  ['Ledger.cs', 'public class Ledger { public int Total => 42; }', 'public'],
  ['Ledger.fs', 'module Ledger\nlet total = 42', 'let'],
  ['Ledger.vb', 'Public Class Ledger\n  Public Total As Integer = 42\nEnd Class', 'Public'],
  ['Home.razor', '@page "/home"\n<Ledger Total="42" />', '@page'],
  ['Home.axaml', '<Grid>\n  <TextBlock Text="{Binding Total}" />\n</Grid>', 'Grid'],
]
const mod = process.platform === 'darwin' ? 'Meta' : 'Control'

test('all packaged readers', { timeout: 90000 }, async (t) => {
  const root = await realpath(await mkdtemp(path.join(os.tmpdir(), 'dotnet-surfaces-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  if (proof) await mkdir(proof, { recursive: true })
  for (const [file, text] of samples) await writeFile(path.join(root, file), text)
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const handlers = new Map(),
    opened = []
  t.after(
    createWorker(
      {
        panels: { handle: (name, fn) => handlers.set(name, fn), post() {} },
        host: {
          call: async (name, input) => {
            if (name === 'workspace.readContext') return { workspaceId: 'demo' }
            if (name === 'workspace.list') return { workspaces: [{ id: 'demo', name: 'Sandbox', path: root }] }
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
        throw Error('Unexpected compiler activation')
      },
    ),
  )

  for (const [file, text, token] of samples) {
    const editor = manifest.contributes.customEditors.find((e) => e.extensions.includes(path.extname(file)))
    for (const [width, colorScheme] of [
      [360, 'dark'],
      [1280, 'light'],
    ]) {
      await t.test(editor.title + ' ' + width + 'px ' + colorScheme, async (t) => {
        const page = await browser.newPage({ viewport: { width, height: 520 }, colorScheme })
        t.after(() => page.close())
        const errors = [],
          requests = []
        page.setDefaultTimeout(6000)
        page.on('pageerror', (error) => errors.push(error.message))
        const panel = { id: file + width, surface: 'editor', document: { path: file, workspaceId: 'demo' } }
        await page.exposeFunction('worker', async (name, input) => {
          requests.push(name)
          const result = await handlers.get(name)(input, { panel })
          if (result.error) errors.push(result.error)
          return result
        })
        await page.addInitScript((value) => {
          window.orca = {
            document: { session: async () => ({ value, onReplace() {}, dispose() {} }) },
            plugin: { request: window.worker, on() {} },
          }
        }, text)
        const origin = 'https://reader.test/'
        await page.route('**/*', async (route) => {
          const url = route.request().url()
          const name = url.slice(origin.length)
          if (
            !url.startsWith(origin) ||
            ![editor.entry, 'editor/bundle.js', 'editor/languages.js'].includes(name)
          ) {
            errors.push('Unexpected request ' + url)
            return route.abort()
          }
          return route.fulfill({
            body: await readFile(new URL(name, assets)),
            contentType: name.endsWith('.html') ? 'text/html' : 'text/javascript',
          })
        })
        await page.goto(origin + editor.entry)
        const content = page.locator('.cm-content')
        await content.waitFor()
        assert.equal(await content.getAttribute('contenteditable'), 'false')
        const highlight = content.locator('.cm-line span').filter({ hasText: token }).first()
        assert.ok(
          await highlight.evaluate(
            (el) => getComputedStyle(el).color !== getComputedStyle(el.closest('.cm-line')).color,
          ),
        )
        await content.press('x')
        assert.equal((await content.locator('.cm-line').allTextContents()).join('\n'), text)
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
        assert.deepEqual(requests, ['reader'])
        if (proof) await page.screenshot({ path: path.join(proof, editor.id + '-' + colorScheme + '.png') })
        // A focused reader must leave Orca's own bindings and retired aliases alone.
        await page.evaluate(() => {
          window.claimed = []
          document.querySelector('.cm-content').addEventListener('keydown', e => {
            if (e.defaultPrevented) window.claimed.push(e.code)
          })
        })
        for (const key of [mod+'+b',mod+'+Alt+b',mod+'+p',mod+'+Shift+o','Alt+F7','Alt+F12',mod+'+F12'])
          await content.press(key)
        assert.deepEqual(await page.evaluate(() => window.claimed), [])
        assert.deepEqual(requests, ['reader'])
        assert.equal(await page.locator('dialog[open], .peek').count(),0)
        await page.getByRole('button', { name: 'Quick Open' }).click()
        const box = page.getByRole('combobox', { name: 'Search files or symbols' })
        await box.fill('MissingFixture')
        await page.getByText(/No matches/).waitFor()
        await box.fill('Ledger.vb')
        await page.getByRole('option').filter({ hasText: 'Ledger.vb' }).waitFor()
        const before = opened.length
        await box.press('Escape')
        await box.waitFor({ state: 'detached' })
        assert.equal(opened.length, before)
        await page.getByRole('button', { name: 'Quick Open' }).click()
        await box.fill('Ledger.vb')
        await page.getByRole('option').filter({ hasText: 'Ledger.vb' }).waitFor()
        await box.press('Enter')
        await box.waitFor({ state: 'detached' })
        assert.deepEqual(opened.slice(before), ['Ledger.vb'])
        assert.equal(await readFile(path.join(root, file), 'utf8'), text)
        assert.deepEqual(errors, [])
      })
    }
  }
})
