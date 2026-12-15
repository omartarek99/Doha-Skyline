import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
if (!process.argv.includes('--check')) {
  const [file, dest] = process.argv.slice(2)
  if (!file || !dest) throw Error('Pass source and output paths')
  const result = spawnSync(
    'toktx',
    ['--t2', '--encode', 'uastc', '--genmipmap', '--zcmp', '18', dest, file],
    { stdio: 'inherit' },
  )
  if (result.status !== 0) throw result.error || Error('Compression failed')
}
for (const path of readdirSync('public', { recursive: true })) {
  if (/\.(png|jpe?g)$/i.test(path)) throw Error('Unexpected raster texture ' + path)
  if (/^textures[\\/].+\.[^.]+$/.test(path) && !path.endsWith('.ktx2'))
    throw Error('Unsupported format ' + path)
  if (!path.endsWith('.ktx2')) continue
  const header = readFileSync(join('public', path))
  if (header.subarray(0, 12).toString('hex') !== 'ab4b5458203230bb0d0a1a0a')
    throw Error(path + ' is not KTX2')
  for (const off of [20, 24]) {
    const n = header.readUInt32LE(off)
    if (!n || n > 2048 || n & (n - 1)) throw Error('Invalid size ' + path)
  }
  if (header.readUInt32LE(40) < 2) throw Error('Missing mipmaps ' + path)
}
console.log('Texture format check passed')
