import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { LoginUser } from '@/lib/api/services/auth/auth.types'
import { requestBackendLogout } from '@/lib/auth/backend-logout'
import {
  AUTH_SESSION_COOKIE_NAME,
  clearAuthSessionCookie,
  clearLegacyUserCookie,
} from '@/lib/auth/session-cookies'

export async function GET() {
  const token = (await cookies()).get(AUTH_SESSION_COOKIE_NAME)?.value
  const backendUrl = process.env.NEXT_PUBLIC_API_URL

  if (!token) {
    const response = NextResponse.json({ user: null }, { status: 401 })
    response.headers.set('Cache-Control', 'no-store')
    return response
  }

  if (!backendUrl) {
    const response = NextResponse.json({ message: 'Backend API is not configured' }, { status: 500 })
    response.headers.set('Cache-Control', 'no-store')
    return response
  }

  try {
    const backendResponse = await fetch(`${backendUrl.replace(/\/+$/, '')}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })

    if (backendResponse.status === 401) {
      const response = NextResponse.json({ user: null }, { status: 401 })
      response.headers.set('Cache-Control', 'no-store')
      clearAuthSessionCookie(response)
      clearLegacyUserCookie(response)
      return response
    }

    if (!backendResponse.ok) {
      const response = NextResponse.json({ user: null }, { status: backendResponse.status })
      response.headers.set('Cache-Control', 'no-store')
      return response
    }

    const user = await backendResponse.json() as LoginUser
    const response = NextResponse.json({ user })
    response.headers.set('Cache-Control', 'no-store')
    return response
  } catch {
    const response = NextResponse.json({ error: 'Session verification unavailable' }, { status: 502 })
    response.headers.set('Cache-Control', 'no-store')
    return response
  }
}

export async function DELETE(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json({ message: 'Invalid request origin' }, { status: 403 })
  }

  const token = (await cookies()).get(AUTH_SESSION_COOKIE_NAME)?.value
  if (!token) {
    const response = NextResponse.json({ success: true })
    response.headers.set('Cache-Control', 'no-store')
    return response
  }

  const backendUrl = process.env.NEXT_PUBLIC_API_URL
  if (!backendUrl) {
    return NextResponse.json({ message: 'Backend API is not configured' }, { status: 500 })
  }

  let backendResponse: Response
  try {
    backendResponse = await requestBackendLogout(backendUrl, token)
  } catch {
    return NextResponse.json({ message: 'Backend API unavailable; logout was not confirmed' }, { status: 502 })
  }

  if (!backendResponse.ok && backendResponse.status !== 401) {
    const status = backendResponse.status >= 400 && backendResponse.status < 600
      ? backendResponse.status
      : 502
    return NextResponse.json(
      { message: 'Backend did not confirm logout' },
      { status },
    )
  }

  const response = NextResponse.json({ success: true })
  response.headers.set('Cache-Control', 'no-store')
  clearAuthSessionCookie(response)
  clearLegacyUserCookie(response)
  return response
}
