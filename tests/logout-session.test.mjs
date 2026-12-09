import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'node:http'
import { NextResponse } from 'next/server.js'
import { requestBackendLogout } from '../lib/auth/backend-logout.ts'
import {
  subscribeToAuthCookieMutations,
  withAuthCookieMutation,
} from '../lib/auth/auth-cookie-mutation.ts'
import { requestSessionLogout } from '../lib/auth/logout-session.ts'
import { AuthOperationGuard } from '../lib/auth/auth-operation.ts'
import {
  clearAuthSessionCookie,
  setAuthSessionCookie,
} from '../lib/auth/session-cookies.ts'

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

test('auth cookie creation and deletion use secure, matching production attributes', () => {
  const originalNodeEnv = process.env.NODE_ENV
  process.env.NODE_ENV = 'production'

  try {
    const createdResponse = NextResponse.json({ user: { id: 'local-user' } })
    setAuthSessionCookie(createdResponse, 'synthetic.jwt.value', 3600)
    const created = createdResponse.headers.getSetCookie().find((value) => value.startsWith('auth-token='))

    const deletedResponse = NextResponse.json({ success: true })
    clearAuthSessionCookie(deletedResponse)
    const deleted = deletedResponse.headers.getSetCookie().find((value) => value.startsWith('auth-token='))

    assert.ok(created)
    assert.ok(deleted)
    for (const attribute of [/HttpOnly/i, /Secure/i, /SameSite=Lax/i, /Path=\//i]) {
      assert.match(created, attribute)
      assert.match(deleted, attribute)
    }
    assert.match(created, /Max-Age=3600/i)
    assert.match(deleted, /Max-Age=0/i)
    assert.match(deleted, /Expires=Thu, 01 Jan 1970/i)
    assert.equal(/;\s*Domain=/i.test(created), false)
    assert.equal(/;\s*Domain=/i.test(deleted), false)
  } finally {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = originalNodeEnv
  }
})

test('logout sends a same-origin DELETE and accepts server confirmation', async () => {
  let request

  await requestSessionLogout(async (url, options) => {
    request = { url, options }
    return jsonResponse(200, { success: true })
  })

  assert.equal(request.url, '/api/auth/session')
  assert.equal(request.options.method, 'DELETE')
  assert.equal(request.options.credentials, 'same-origin')
})

test('logout rejects 401 and 500 responses without confirmation', async () => {
  for (const status of [401, 500]) {
    await assert.rejects(
      requestSessionLogout(async () => jsonResponse(status, { success: false })),
      new RegExp(`status ${status}`),
    )
  }
})

test('logout propagates network failures', async () => {
  const networkError = new TypeError('Failed to fetch')

  await assert.rejects(
    requestSessionLogout(async () => { throw networkError }),
    networkError,
  )
})

test('logout rejects a successful HTTP response without explicit confirmation', async () => {
  await assert.rejects(
    requestSessionLogout(async () => jsonResponse(200, { success: false })),
    /did not confirm session removal/,
  )
})

test('old logout cannot clear a newer login session', () => {
  const guard = new AuthOperationGuard()
  const logoutOperation = guard.beginLogout()
  const loginOperation = guard.beginLogin()

  assert.equal(guard.isCurrent(logoutOperation), false)
  assert.equal(guard.isCurrent(loginOperation), true)

  guard.finishLogout(logoutOperation)
  assert.notEqual(guard.beginLogout(), null)
})

test('second logout is blocked while the first logout is in flight', () => {
  const guard = new AuthOperationGuard()
  const first = guard.beginLogout()

  assert.notEqual(first, null)
  assert.equal(guard.beginLogout(), null)

  guard.finishLogout(first)
  assert.notEqual(guard.beginLogout(), null)
})

test('simulated tabs serialize login and logout cookie mutations through a shared lock', async () => {
  let lockTail = Promise.resolve()
  const requestLock = async (_name, callback) => {
    const previous = lockTail
    let release
    lockTail = new Promise((resolve) => { release = resolve })
    await previous
    try {
      return await callback()
    } finally {
      release()
    }
  }
  let releaseFirst
  let secondStarted = false

  const first = withAuthCookieMutation('logout', () => new Promise((resolve) => {
    releaseFirst = resolve
  }), requestLock)
  await Promise.resolve()

  const second = withAuthCookieMutation('login', async () => {
    secondStarted = true
  }, requestLock)
  await Promise.resolve()
  assert.equal(secondStarted, false)

  releaseFirst()
  await Promise.all([first, second])
  assert.equal(secondStarted, true)
})

test('login cookie mutation fails closed when browser Web Locks are unavailable', async () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const originalBroadcastChannel = Object.getOwnPropertyDescriptor(globalThis, 'BroadcastChannel')
  let operationStarted = false

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { dispatchEvent() {} },
  })
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {},
  })
  Object.defineProperty(globalThis, 'BroadcastChannel', {
    configurable: true,
    value: undefined,
  })

  try {
    await assert.rejects(
      withAuthCookieMutation('login', async () => { operationStarted = true }),
      /Secure cross-tab session coordination is unavailable/,
    )
    assert.equal(operationStarted, false)
  } finally {
    if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow)
    else delete globalThis.window

    if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator)
    else delete globalThis.navigator

    if (originalBroadcastChannel) {
      Object.defineProperty(globalThis, 'BroadcastChannel', originalBroadcastChannel)
    } else {
      delete globalThis.BroadcastChannel
    }
  }
})

test('cross-tab mutation messages update local session subscribers', () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const originalBroadcastChannel = Object.getOwnPropertyDescriptor(globalThis, 'BroadcastChannel')
  const listeners = new EventTarget()
  const instances = []

  class TestBroadcastChannel {
    constructor(name) {
      this.name = name
      this.onmessage = null
      instances.push(this)
    }
    postMessage() {}
    close() {}
  }

  Object.defineProperty(globalThis, 'window', { configurable: true, value: listeners })
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} })
  Object.defineProperty(globalThis, 'BroadcastChannel', {
    configurable: true,
    value: TestBroadcastChannel,
  })

  const received = []
  let unsubscribe
  try {
    unsubscribe = subscribeToAuthCookieMutations((event) => received.push(event))
    assert.equal(instances.length, 1)
    instances[0].onmessage({
      data: {
        kind: 'login',
        phase: 'start',
        local: false,
        source: 'other-tab',
      },
    })
    assert.deepEqual(received, [{
      kind: 'login',
      phase: 'start',
      local: false,
      source: 'other-tab',
    }])
  } finally {
    unsubscribe?.()
    if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow)
    else delete globalThis.window
    if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator)
    else delete globalThis.navigator
    if (originalBroadcastChannel) {
      Object.defineProperty(globalThis, 'BroadcastChannel', originalBroadcastChannel)
    } else {
      delete globalThis.BroadcastChannel
    }
  }
})

test('backend logout uses POST /api/auth/logout with the current bearer token', async (t) => {
  let received
  const server = createServer((request, response) => {
    received = {
      method: request.method,
      url: request.url,
      authorization: request.headers.authorization,
    }
    request.resume()
    request.on('end', () => {
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ message: 'logged out' }))
    })
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  }))

  const address = server.address()
  const response = await requestBackendLogout(
    `http://127.0.0.1:${address.port}/api/`,
    'synthetic.jwt.value',
  )

  assert.equal(response.status, 200)
  assert.deepEqual(received, {
    method: 'POST',
    url: '/api/auth/logout',
    authorization: 'Bearer synthetic.jwt.value',
  })
})
