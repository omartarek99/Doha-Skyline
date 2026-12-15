import { spawnSync } from 'node:child_process'
const [file, out] = process.argv.slice(2)
if (!file?.endsWith('.glb') || !out?.endsWith('.glb') || file === out)
  throw Error('Provide distinct input and output .glb paths.')
const task = spawnSync(
  process.execPath,
  [
    'node_modules/@gltf-transform/cli/bin/cli.js',
    'optimize',
    file,
    out,
    '--compress',
    'meshopt',
    '--texture-compress',
    'ktx2',
    '--texture-size',
    '1024',
  ],
  { stdio: 'inherit' },
)
process.exitCode = task.status ?? 1
