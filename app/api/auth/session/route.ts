import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { user, token } = await request.json()

    const response = NextResponse.json({ success: true })

    const maxAge = 60 * 60 * 24 * 7 // 7 days

    if (token) {
      response.cookies.set({
        name: 'auth-token',
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge,
      })
    }

    if (user) {
      response.cookies.set({
        name: 'auth-user',
        value: JSON.stringify(user),
        httpOnly: false, // Accessible to client if needed, read by cookies() on server
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge,
      })
    }

    return response
  } catch (error) {
    return NextResponse.json({ error: 'Failed to set session' }, { status: 500 })
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true })

  response.cookies.set({
    name: 'auth-token',
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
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

  return response
}
