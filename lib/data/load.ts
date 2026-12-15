import entries from '@/data/sites'
import rooms from '@/data/roomTypes.json'
import city from '@/data/city.json'
import en from '@/data/i18n/en.json'
import ar from '@/data/i18n/ar.json'
import type { Site } from './schemas'
export type Lang = 'en' | 'ar'
export type Copy = typeof en
export const strings: { en: Copy; ar: Copy } = { en, ar }
export { city }
export const catalog: Record<string, (typeof rooms)['grand']> = rooms
export const sites = entries as unknown as Site[]
export function byId(id?: string) {
  return sites.find((b) => b.id === id)
}
export interface ContentAdapter {
  list(): Promise<Site[]>
}
export const local: ContentAdapter = { list: async () => sites }
export class SanityAdapter implements ContentAdapter {
  constructor(private query: () => Promise<unknown>) {}
  async list() {
    const { siteSchema } = await import('./schemas')
    return siteSchema.array().parse(await this.query())
  }
}
