import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const token = request.cookies.get('auth-token')?.value
  const userCookie = request.cookies.get('auth-user')?.value

  let userRole: string | null = null
  if (userCookie) {
    try {
      const user = JSON.parse(decodeURIComponent(userCookie))
      userRole = user?.role?.toUpperCase() || null
    } catch {
      try {
        const user = JSON.parse(userCookie)
        userRole = user?.role?.toUpperCase() || null
      } catch {
        // Parse error
      }
    }
  }

  const isAuthenticated = Boolean(token && userCookie && userRole)

  const isProfileRoute = pathname === '/profile' || pathname.startsWith('/profile/')
  const isBookingsRoute = pathname === '/bookings' || pathname.startsWith('/bookings/')
  const isProviderRoute = pathname === '/provider' || pathname.startsWith('/provider/')
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/')

  // 1. Guest (Not Logged In): Redirect to /login
  if (!isAuthenticated) {
    if (isProfileRoute || isBookingsRoute || isProviderRoute || isAdminRoute) {
      const loginUrl = new URL('/login', request.url)
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  // 2. Admin: Forbid /bookings, /provider/*, /profile/* -> Redirect to /admin
  if (userRole === 'ADMIN') {
    if (isBookingsRoute || isProviderRoute || isProfileRoute) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
  }

  // 3. Provider: Forbid /bookings, /profile/*, /admin/* -> Redirect to /provider/dashboard
  if (userRole === 'PROVIDER') {
    if (isBookingsRoute || isProfileRoute || isAdminRoute) {
      return NextResponse.redirect(new URL('/provider/dashboard', request.url))
    }
  }

  // 4. Customer: Forbid /provider/*, /admin/* -> Redirect to /profile/personal
  if (userRole === 'CUSTOMER') {
    if (isProviderRoute || isAdminRoute) {
      return NextResponse.redirect(new URL('/profile/personal', request.url))
    }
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
  ],
}
