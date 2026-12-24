import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('community listing has a complete description, an allowed name and usable PNGs', async () => {
  const root = new URL('../dist/csharp/', import.meta.url)
  const manifest = JSON.parse(await readFile(new URL('orca-plugin.json',root),'utf8'))
  assert.doesNotMatch(manifest.name, /^orca\b|\bofficial orca\b/i)
  assert.ok(manifest.description.length <= 300, 'The directory truncates descriptions at 300 characters')
  assert.match(manifest.description, /[.!?]$/)
  let bytes = 0
  async function dimensions(asset, w, h, maxKiB) {
    const data = await readFile(new URL(asset,root))
    assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
    assert.ok(data.length <= maxKiB * 1024, asset)
    bytes += data.length
    const width = data.readUInt32BE(16), height = data.readUInt32BE(20)
    assert.ok(width >= w && height >= h && width*h === height*w, asset)
  }
  await dimensions(manifest.icon,128,128,256)
  await dimensions(manifest.cover.path,800,500,1024)
  assert.ok(manifest.screenshots.length > 0 && manifest.screenshots.length <= 6)
  for (const shot of manifest.screenshots) {
    assert.ok(shot.alt.trim() && shot.caption.trim())
    await dimensions(shot.path,1280,800,1536)
  }
  assert.ok(bytes <= 8 * 1024 * 1024)
})
