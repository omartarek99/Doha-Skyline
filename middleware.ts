import { interiorsEnabled } from '@/lib/tour'
import { NextResponse, type NextRequest } from 'next/server'
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone()
  if (url.pathname === '/') {
    url.pathname = '/ar'
    return NextResponse.redirect(url)
  }
  // Preserve the selected building, language, tower and daylight on old room links.
  const legacy = url.pathname.match(/^((?:\/(?:en|ar))?\/b\/[^/]+)\/(?:-1|\d{1,2})\/?$/)
  if (
    !interiorsEnabled &&
    (legacy || (url.searchParams.has('room') && /^\/(?:ar\/|en\/)?b\/[^/]+$/.test(url.pathname)))
  ) {
    if (legacy) url.pathname = legacy[1]
    url.searchParams.delete('room')
    return NextResponse.redirect(url)
  }
  if (/^\/(ar|en)(\/|$)/.test(url.pathname)) return NextResponse.next()
  url.pathname = '/en' + (url.pathname === '/' ? '' : url.pathname)
  return NextResponse.rewrite(url)
}
export const config = { matcher: ['/((?!_next|api|.*\\..*).*)'] }
