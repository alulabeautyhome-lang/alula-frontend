import type { NextResponse } from 'next/server'

export const AUTH_SESSION_COOKIE_NAME = 'auth-token'

function getCookieOptions(httpOnly = true) {
  return {
    httpOnly,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  }
}

export function setAuthSessionCookie(response: NextResponse, token: string, maxAge: number) {
  response.cookies.set(AUTH_SESSION_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge,
  })
}

export function clearAuthSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: AUTH_SESSION_COOKIE_NAME,
    value: '',
    ...getCookieOptions(),
    maxAge: 0,
    expires: new Date(0),
  })
}

export function clearLegacyUserCookie(response: NextResponse, httpOnly = true) {
  response.cookies.set({
    name: 'auth-user',
    value: '',
    ...getCookieOptions(httpOnly),
    maxAge: 0,
    expires: new Date(0),
  })
}
