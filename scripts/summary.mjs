import { readFileSync, writeFileSync } from 'node:fs'
const { samples } = JSON.parse(readFileSync('docs/perf/native.json', 'utf8'))
const range = (field, divisor, unit) => {
  const xs = samples.map((v) => Number(v[field]) / divisor)
  return (
    [Math.min(...xs), Math.max(...xs)]
      .map((x) => x.toLocaleString('en-US', { maximumFractionDigits: 2 }))
      .join('–') + unit
  )
}
const summary = {
  ready: range('webglReadyObservedMs', 1000, ' s'),
  calls: range('calls', 1, ''),
  tris: range('tris', 1000, ' k'),
}
writeFileSync(
  'docs/perf/summary.js',
  Object.entries(summary)
    .map(
      ([id, v]) =>
        'document.getElementById(' + JSON.stringify(id) + ').textContent=' + JSON.stringify(v),
    )
    .join('\n') + '\n',
)
