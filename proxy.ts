import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // This is only an optimistic redirect hint. NestJS verifies every protected API request.
  const hasSessionCookie = Boolean(request.cookies.get('auth-token')?.value)

  const isProfileRoute = pathname === '/profile' || pathname.startsWith('/profile/')
  const isBookingsRoute = pathname === '/bookings' || pathname.startsWith('/bookings/')
  const isProviderRoute = pathname === '/provider' || pathname.startsWith('/provider/')
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/')
  const isPendingRoute = pathname === '/register/pending'

  // Missing cookies can redirect guests early, but cookie presence does not authenticate a request.
  if (!hasSessionCookie) {
    if (isProfileRoute || isBookingsRoute || isProviderRoute || isAdminRoute || isPendingRoute) {
      const loginUrl = new URL('/login', request.url)
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/profile/:path*',
    '/profile',
    '/bookings/:path*',
    '/bookings',
    '/provider/:path*',
    '/provider',
    '/admin/:path*',
    '/admin',
    '/register/pending',
  ],
}
