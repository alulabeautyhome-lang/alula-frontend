import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { LoginUser } from '@/lib/api/services/auth/auth.types'

const COOKIE_NAME = 'auth-token'
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
}

function clearSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: COOKIE_NAME,
    value: '',
    ...COOKIE_OPTIONS,
    expires: new Date(0),
  })
}

function clearLegacyUserCookie(response: NextResponse) {
  response.cookies.set({
    name: 'auth-user',
    value: '',
    ...COOKIE_OPTIONS,
    expires: new Date(0),
  })
}

export async function GET() {
  const token = (await cookies()).get(COOKIE_NAME)?.value
  const backendUrl = process.env.NEXT_PUBLIC_API_URL

  if (!token || !backendUrl) {
    const response = NextResponse.json({ user: null }, { status: 401 })
    response.headers.set('Cache-Control', 'no-store')
    if (token) clearSessionCookie(response)
    clearLegacyUserCookie(response)
    return response
  }

  try {
    const backendResponse = await fetch(`${backendUrl.replace(/\/+$/, '')}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })

    if (!backendResponse.ok) {
      const response = NextResponse.json({ user: null }, { status: backendResponse.status })
      response.headers.set('Cache-Control', 'no-store')
      if (backendResponse.status === 401) {
        clearSessionCookie(response)
        clearLegacyUserCookie(response)
      }
      return response
    }

    const user = await backendResponse.json() as LoginUser
    const response = NextResponse.json({ user })
    response.headers.set('Cache-Control', 'no-store')
    return response
  } catch {
    return NextResponse.json({ error: 'Session verification unavailable' }, { status: 502 })
  }
}

export async function DELETE(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json({ message: 'Invalid request origin' }, { status: 403 })
  }

  const response = NextResponse.json({ success: true })
  response.headers.set('Cache-Control', 'no-store')
  clearSessionCookie(response)
  clearLegacyUserCookie(response)
  return response
}
