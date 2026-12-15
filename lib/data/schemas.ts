import { z } from 'zod'
const label = z.object({ en: z.string().min(1), ar: z.string().min(1) })
const positive = z.number().positive()
const tint = z.string().regex(/^#[0-9a-fA-F]{6}$/)
const vector = z.tuple([z.number(), z.number(), z.number()])
export const towerSchema = z.object({
  model: z.enum(['aspire', 'burj-doha', 'kempinski', 'al-mana', 'palm', 'trade', 'katara']).optional(),
  id: z.string(),
  archetype: z.enum([
    'cylinder-mashrabiya',
    'twisting-hourglass',
    'hex-twin-palm',
    'stacked-volumes',
    'art-deco-setback',
    'cylinder-cone-telecom',
    'corporate-tower',
    'glass-slab-hotel',
    'torch-spire',
    'four-tower-plaza',
    'twin-crescent-swords',
    'pattern-slab',
  ]),
  params: z.object({ height: positive, w: positive, d: positive, sign: z.number() }),
  offset: vector,
  rotationY: z.number(),
  floorCount: positive.int(),
  floorToFloor: positive,
  groundHeight: positive,
  override: z.object({ url: z.string(), scale: positive, offset: vector, rotY: z.number() }).nullable(),
})
export const siteSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: label,
  district: z.enum(['west-bay', 'corniche', 'lusail', 'aspire']),
  mapPosition: vector,
  verified: z.boolean(),
  geo: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).nullable(),
  facts: z.object({
    heightM: positive,
    floors: positive.int().nullable(),
    uses: z.array(z.enum(['hotel', 'office', 'telecom', 'mixed', 'hotelHomes'])).min(1),
    architect: z.string().nullable(),
    highlights: z.array(label).min(1),
  }),
  sources: z.array(z.object({ label: z.string(), url: z.string().url() })).min(1),
  towers: z.array(towerSchema).min(1),
  nightSignature: z.object({ type: z.string(), color: z.string() }),
  dayLook: z.object({
    facadeTint: tint,
    goldenTint: tint,
    blueTint: tint,
    nightTint: tint,
    cladding: z.tuple([tint, tint, tint, tint]),
  }),
  program: z.object({
    template: z.enum([
      'office-corporate',
      'office-retail-mixed',
      'hotel-residences',
      'hotel-tower',
      'torch-hotel',
    ]),
    stops: z.record(z.string(), z.string()),
  }),
  interiorTheme: z.enum(['sand', 'cool', 'gulf', 'hotel', 'deco', 'torch']),
  hero: z.object({ angle: z.number(), sweep: z.number(), focus: z.number() }),
  floors: z
    .array(
      z.object({
        tower: z.string(),
        level: z.number().int(),
        type: z.string(),
        rooms: z.array(z.string()).optional(),
      }),
    )
    .optional(),
})
export type Site = z.infer<typeof siteSchema>
export type Tower = z.infer<typeof towerSchema>
export const roomSchema = z.record(
  z.string(),
  z.object({ name: label, category: z.string(), set: z.string() }),
)
