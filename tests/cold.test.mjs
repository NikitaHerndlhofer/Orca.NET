import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

// Delay the Orca bridge at the first connection so no machine timing determines the race.
test('moving the caret cancels a cold jump, and the next jump still opens the requested file', async (t) => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  page.setDefaultTimeout(5000)
  const source = 'public class Caller { public Target Value; }'
  const opened = [],
    errors = []
  let release
  const ready = new Promise((resolve) => {
    release = resolve
  })
  const mod = process.platform === 'darwin' ? 'Meta' : 'Control'
  await page.exposeFunction('bridge', async (name, input) => {
    switch (name) {
      case 'reader':
        return { value: { path: 'Caller.cs' } }
      case 'prepare':
        await ready
        return { value: true }
      case 'autoBind':
        return { value: { workspaceId: 'demo', path: 'Caller.cs', target: 'Demo.slnx' } }
      case 'lease':
        return new Promise(() => {})
      case 'sync':
      case 'close':
        return { value: null }
      case 'feature':
        if (input.method === 'semanticTokens/range')
          return { value: { data: [0, 13, 6, 0, 0], legend: ['class'] } }
        if (input.method === 'definition') {
          const word = source.slice(input.params.position.character).match(/^\w+/)?.[0]
          const path = 'Target'.endsWith(word) ? 'Target.cs' : 'Other.cs'
          return { value: [{ path, range: { start: { line: 0, character: 0 }, end: { line: 0, character: 6 } } }] }
        }
        break
      case 'open':
        opened.push(input.path)
        return { value: null }
    }
    errors.push([name, input.method])
    return { error: 'Unexpected reader request' }
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript((value) => {
    window.orca = {
      document: { session: async () => ({ value, onReplace() {}, dispose() {} }) },
      plugin: { request: window.bridge, on() {} },
    }
  }, source)
  for (const asset of ['index.html', 'bundle.js']) {
    const body = await readFile(new URL('../dist/csharp/editor/' + asset, import.meta.url))
    await page.route('https://cold.test/' + asset, (r) =>
      r.fulfill({ body, contentType: asset.endsWith('.html') ? 'text/html' : 'text/javascript' }),
    )
  }
  await page.goto('https://cold.test/index.html')
  const target = page.locator('.cm-line span').filter({ hasText: /^Target$/ })
  await target.click({ modifiers: [mod, 'Shift'] })
  await page.getByText('Connecting to the workspace…').waitFor()
  await page
    .locator('.cm-line span')
    .filter({ hasText: /^Caller$/ })
    .click()
  release()
  await page.locator('.cs-sem-class').waitFor()
  assert.deepEqual(opened, [])
  await target.click({ modifiers: [mod, 'Shift'] })
  await page.waitForFunction(() => document.getElementById('status').textContent === '')
  assert.deepEqual(opened, ['Target.cs'])
  assert.deepEqual(errors, [])
})
