import { readFileSync as read, readdirSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const manifest = JSON.parse(read('.next/app-build-manifest.json', 'utf8'))
const paths = Object.keys(manifest.pages).filter((key) => key === '/layout' || key.startsWith('/[lang]'))
const chunks = new Set(paths.flatMap((key) => manifest.pages[key]).filter((s) => s.endsWith('.js')))
const compressed = [...chunks].reduce((sum, path) => sum + gzipSync(read('.next/' + path)).length, 0)
const size = Math.ceil(compressed / 1024)
console.log('Synchronous Next route chunks, gzip', size, 'KiB in', chunks.size, 'files')
if (!size || size > 220) process.exitCode = 1
for (const file of readdirSync('public', { recursive: true })) {
  if (/\.glb$/.test(file) && statSync('public/' + file).size > 1.5 * 1024 ** 2)
    throw Error(file + ' exceeds low-tier budget')
}
