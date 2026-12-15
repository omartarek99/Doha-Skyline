import { check } from '../lib/data/check'
import { sites } from '../lib/data/load'
import { levels, layout, floorType } from '../lib/data/expand'
import { mkdirSync, writeFileSync } from 'node:fs'
console.log(check())
if (process.argv.includes('--write')) {
  mkdirSync('.generated', { recursive: true })
  for (const b of sites)
    writeFileSync(
      '.generated/' + b.id + '.json',
      JSON.stringify(
        b.towers.map((t) => ({
          tower: t.id,
          floors: levels(t).map((level) => ({
            level,
            type: floorType(b, t, level),
            rooms: layout(b, t, level),
          })),
        })),
      ),
    )
}
