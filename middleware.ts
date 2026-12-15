import {NextResponse,type NextRequest} from 'next/server'
export function middleware(request:NextRequest){
 const url=request.nextUrl.clone()
 if(/^\/(ar|en)(\/|$)/.test(url.pathname))return NextResponse.next()
 url.pathname='/en'+(url.pathname==='/'?'':url.pathname)
 return NextResponse.rewrite(url)
}
export const config={matcher:['/((?!_next|api|.*\\..*).*)']}
