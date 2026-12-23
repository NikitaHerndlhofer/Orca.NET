import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import path from 'node:path'
const sides = process.argv.slice(2)
if (!sides.length) sides.push('dist/csharp')
const browser = await chromium.launch()
const text =
  'public class Ledger {\n' +
  Array.from({ length: 4000 }, (_, i) => '  public int Value' + i + '() => ' + i + ';').join('\n') +
  '\n}'
try {
  for (let round = 1; round <= Number(process.env.ROUNDS || 5); round++)
    for (const side of sides) {
      const context = await browser.newContext()
      const page = await context.newPage()
      const errors = [],
        calls = []
      page.on('pageerror', (error) => errors.push(error.message))
      const session = await context.newCDPSession(page)
      await session.send('Performance.enable', { timeDomain: 'threadTicks' })
      await page.exposeFunction('worker', (name) => {
        calls.push(name)
        return { value: name === 'reader' ? { path: 'App/Caller.cs' } : null }
      })
      await page.addInitScript((source) => {
        window.orca = {
          document: {
            session: async () => {
              window.sessionStart = performance.now()
              return { value: source, onReplace() {}, dispose() {} }
            },
          },
          plugin: { request: window.worker, on() {} },
        }
        const observer = new MutationObserver(() => {
          const initial = document.querySelector('#first-screen span')
          if (
            initial?.textContent === 'public' &&
            window.firstColor === undefined &&
            getComputedStyle(initial).color !== getComputedStyle(initial.parentElement).color
          ) {
            window.firstColor = performance.now()
            requestAnimationFrame(() => {
              if (initial.isConnected) window.firstFrame = performance.now()
            })
          }
          const span = document.querySelector('.cm-content .cm-line span')
          if (
            span?.textContent !== 'public' ||
            getComputedStyle(span).color === getComputedStyle(span.parentElement).color
          )
            return
          observer.disconnect()
          window.ready = performance.now()
          window.firstColor ??= window.ready
          requestAnimationFrame(() => {
            window.firstFrame ??= performance.now()
          })
          requestAnimationFrame(() => requestAnimationFrame(() => (window.painted = performance.now())))
        })
        observer.observe(document, { childList: true, subtree: true })
      }, text)
      for (const [file, contentType] of [
        ['index.html', 'text/html'],
        ['bundle.js', 'text/javascript'],
      ]) {
        const body = await readFile(path.join(side, 'editor', file))
        await page.route('https://bench.test/' + file, (r) => r.fulfill({ body, contentType }))
      }
      const start = performance.now()
      await page.goto('https://bench.test/index.html')
      await page.waitForFunction(() => window.ready, undefined, { timeout: 5000 })
      const wall = performance.now() - start
      await page.waitForFunction(() => window.painted)
      const timings = await page.evaluate(() => ({
        firstColor,
        firstFrame,
        ready,
        fromSession: firstColor - sessionStart,
        painted,
      }))
      const metrics = Object.fromEntries(
        (await session.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
      )
      assert.deepEqual(errors, [])
      console.log(
        JSON.stringify({
          round,
          side,
          wall,
          ...timings,
          cpu: metrics.TaskDuration * 1000,
          heapMiB: metrics.JSHeapUsedSize / 1048576,
          calls,
        }),
      )
      await context.close()
    }
} finally {
  await browser.close()
}
