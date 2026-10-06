import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const COOKIE_NAME = 'auth-token'
const LOGIN_PATH = 'auth/login'
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
}

type RouteContext = { params: Promise<{ path: string[] }> }

function getTokenMaxAge(token: string) {
  const payloadPart = token.split('.')[1]
  if (!payloadPart) return null

  try {
    const payload = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { exp?: unknown }
    if (typeof payload.exp !== 'number') return null
    return Math.floor(payload.exp - Date.now() / 1000)
  } catch {
    return null
  }
}

function rejectCrossSiteRequest(request: NextRequest) {
  const origin = request.headers.get('origin')
  return !origin || origin !== new URL(request.url).origin
}

function expiredCookie(response: NextResponse) {
  response.cookies.set({
    name: COOKIE_NAME,
    value: '',
    ...COOKIE_OPTIONS,
    maxAge: 0,
    expires: new Date(0),
  })
  response.cookies.set({
    name: 'auth-user',
    value: '',
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: new Date(0),
  })
}

async function proxyRequest(request: NextRequest, context: RouteContext) {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method) && rejectCrossSiteRequest(request)) {
    return NextResponse.json({ message: 'Invalid request origin' }, { status: 403 })
  }

  const backendBase = process.env.NEXT_PUBLIC_API_URL
  if (!backendBase) {
    return NextResponse.json({ message: 'Backend API is not configured' }, { status: 500 })
  }

  const { path } = await context.params
  const pathString = path.map((part) => encodeURIComponent(part)).join('/')
  const incomingUrl = new URL(request.url)
  const targetUrl = new URL(`${backendBase.replace(/\/+$/, '')}/${pathString}`)
  targetUrl.search = incomingUrl.search

  const headers = new Headers()
  const contentType = request.headers.get('content-type')
  const accept = request.headers.get('accept')
  if (contentType) headers.set('content-type', contentType)
  if (accept) headers.set('accept', accept)

  const token = (await cookies()).get(COOKIE_NAME)?.value
  if (token && pathString !== LOGIN_PATH) {
    headers.set('authorization', `Bearer ${token}`)
  }

  const hasBody = !['GET', 'HEAD'].includes(request.method)
  let backendResponse: Response
  try {
    const fetchOptions: RequestInit & { duplex?: 'half' } = {
      method: request.method,
      headers,
      cache: 'no-store',
      redirect: 'manual',
    }
    if (hasBody && request.body) {
      fetchOptions.body = request.body
      fetchOptions.duplex = 'half'
    }
    backendResponse = await fetch(targetUrl, fetchOptions)
  } catch {
    return NextResponse.json({ message: 'Backend API unavailable' }, { status: 502 })
  }

  if (pathString === LOGIN_PATH && request.method === 'POST' && backendResponse.ok) {
    const result = await backendResponse.json() as { accessToken?: string; user?: unknown }
    const maxAge = result.accessToken ? getTokenMaxAge(result.accessToken) : null
    if (!result.accessToken || !result.user || maxAge === null || maxAge <= 0) {
      return NextResponse.json({ message: 'Invalid login response from backend' }, { status: 502 })
    }

    const response = NextResponse.json({ user: result.user })
    response.headers.set('Cache-Control', 'no-store')
    response.cookies.set(COOKIE_NAME, result.accessToken, { ...COOKIE_OPTIONS, maxAge })
    response.cookies.set({
      name: 'auth-user',
      value: '',
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(0),
    })
    return response
  }

  const responseHeaders = new Headers()
  const responseContentType = backendResponse.headers.get('content-type')
  if (responseContentType) responseHeaders.set('content-type', responseContentType)
  responseHeaders.set('Cache-Control', 'no-store')

  const responseBody = request.method === 'HEAD'
    || backendResponse.status === 204
    || backendResponse.status === 304
    ? null
    : backendResponse.body
  const response = new NextResponse(responseBody, {
    status: backendResponse.status,
    statusText: backendResponse.statusText,
    headers: responseHeaders,
  })

  if (backendResponse.status === 401 && pathString !== LOGIN_PATH) {
    expiredCookie(response)
  }

  return response
}

export const GET = proxyRequest
export const POST = proxyRequest
export const PUT = proxyRequest
export const PATCH = proxyRequest
export const DELETE = proxyRequest
