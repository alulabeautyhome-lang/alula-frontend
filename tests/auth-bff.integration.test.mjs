import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { createServer as createNetServer } from 'node:net'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import test from 'node:test'
import '../tests/helpers/local-only-network.cjs'
import {
  withAuthCookieMutation,
  withAuthSessionCheck,
} from '../lib/auth/auth-cookie-mutation.ts'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const guardPath = path.join(projectRoot, 'tests', 'helpers', 'local-only-network.cjs')

function deferred() {
  let resolve
  const promise = new Promise((done) => { resolve = done })
  return { promise, resolve }
}

function makeToken(sessionName) {
  const payload = Buffer.from(JSON.stringify({
    exp: Math.floor(Date.now() / 1000) + 3600,
    sessionName,
  })).toString('base64url')
  return `header.${payload}.signature`
}

function getSetCookies(response) {
  return response.headers.getSetCookie?.() ?? [response.headers.get('set-cookie') ?? '']
}

function authCookie(setCookies) {
  const header = setCookies.find((value) => value.startsWith('auth-token='))
  assert.ok(header, 'expected auth-token Set-Cookie header')
  return { header, cookie: header.split(';', 1)[0] }
}

function hasAuthCookieMutation(response) {
  return getSetCookies(response).some((value) => value.startsWith('auth-token='))
}

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  return server.address().port
}

async function getFreePort() {
  const server = createNetServer()
  const port = await listen(server)
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  return port
}

async function waitFor(predicate, message, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await predicate()) return
    await delay(150)
  }
  throw new Error(message)
}

function lockProvider() {
  let tail = Promise.resolve()
  return async (_name, callback) => {
    const previous = tail
    let release
    tail = new Promise((resolve) => { release = resolve })
    await previous
    try {
      return await callback()
    } finally {
      release()
    }
  }
}

test('local BFF auth integration blocks external networking and verifies cookie/session flows', {
  timeout: 180_000,
}, async (t) => {
  await assert.rejects(fetch('https://external-network.invalid'), /blocked non-local network access/)

  let loginCount = 0
  let logoutBehavior = { status: 200 }
  let sessionBehavior = { status: 401 }
  let slow401Gate = null
  let sessionGate = null
  let logoutGate = null
  const backendRequests = []

  const backend = createServer((request, response) => {
    request.resume()
    request.on('end', async () => {
      backendRequests.push({
        method: request.method,
        url: request.url,
        authorization: request.headers.authorization,
      })
      response.setHeader('content-type', 'application/json')

      if (request.method === 'POST' && request.url === '/api/auth/login') {
        loginCount += 1
        const accessToken = makeToken(`session-${loginCount}`)
        response.end(JSON.stringify({
          accessToken,
          user: { id: `local-user-${loginCount}`, role: 'CUSTOMER' },
        }))
        return
      }

      if (request.method === 'POST' && request.url === '/api/auth/logout') {
        if (logoutGate) await logoutGate.promise
        if (logoutBehavior.networkError) {
          response.destroy()
          return
        }
        response.statusCode = logoutBehavior.status
        response.end(JSON.stringify({ message: 'synthetic backend response' }))
        return
      }

      if (request.method === 'GET' && request.url === '/api/resource/slow-401') {
        if (slow401Gate) await slow401Gate.promise
        response.statusCode = 401
        response.end(JSON.stringify({ message: 'synthetic expired session' }))
        return
      }

      if (request.method === 'GET' && request.url === '/api/users/me') {
        if (sessionGate) await sessionGate.promise
        if (sessionBehavior.networkError) {
          response.destroy()
          return
        }
        response.statusCode = sessionBehavior.status
        response.end(JSON.stringify({ message: 'synthetic session response' }))
        return
      }

      response.statusCode = 401
      response.end(JSON.stringify({ message: 'synthetic unauthorized' }))
    })
  })

  const backendPort = await listen(backend)
  const appPort = await getFreePort()
  const appHost = `http://127.0.0.1:${appPort}`
  const origin = `http://localhost:${appPort}`
  const app = spawn(process.execPath, [
    path.join(projectRoot, 'node_modules', 'next', 'dist', 'bin', 'next'),
    'dev',
    '--hostname',
    '127.0.0.1',
    '--port',
    String(appPort),
  ], {
    cwd: projectRoot,
    env: {
      ...process.env,
      NODE_ENV: 'development',
      NEXT_PUBLIC_API_URL: `http://127.0.0.1:${backendPort}/api`,
      NEXT_TELEMETRY_DISABLED: '1',
      FE13_NEXT_TEST_CHILD: '1',
      NODE_OPTIONS: `--require="${guardPath.replaceAll('\\', '/')}"`,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  let appOutput = ''
  app.stdout.on('data', (chunk) => { appOutput = `${appOutput}${chunk}`.slice(-20_000) })
  app.stderr.on('data', (chunk) => { appOutput = `${appOutput}${chunk}`.slice(-20_000) })

  const requestApp = (pathname, options = {}) => fetch(`${appHost}${pathname}`, {
    ...options,
    headers: {
      host: `localhost:${appPort}`,
      ...(options.headers ?? {}),
    },
  })

  t.after(async () => {
    if (app.exitCode === null) {
      app.kill()
      await Promise.race([once(app, 'exit'), delay(5_000)])
    }
    if (backend.listening) {
      await new Promise((resolve, reject) => backend.close((error) => error ? reject(error) : resolve()))
    }
  })

  try {
    await waitFor(async () => {
      if (app.exitCode !== null) throw new Error(`Next dev exited before readiness: ${appOutput}`)
      try {
        const response = await requestApp('/api/auth/session')
        return response.status === 401
      } catch {
        return false
      }
    }, `Next dev did not become ready: ${appOutput}`)
  } catch (error) {
    throw new Error(`Local-only BFF test could not start Next dev: ${error.message}`)
  }

  const login = async () => requestApp('/api/backend/auth/login', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'synthetic@example.invalid', password: 'synthetic-only-password' }),
  })
  const logout = (cookie) => requestApp('/api/auth/session', {
    method: 'DELETE',
    headers: { origin, cookie },
  })

  await t.test('login calls only the local mock and never returns JWT to the client', async () => {
    const response = await login()
    const bodyText = await response.text()
    assert.equal(response.status, 200, `BFF login failed (${response.status}): ${bodyText}; backend requests=${backendRequests.length}; Next log=${appOutput.slice(-1500)}`)
    const body = JSON.parse(bodyText)
    assert.equal(Object.hasOwn(body, 'accessToken'), false)
    assert.equal(body.user.role, 'CUSTOMER')

    const created = authCookie(getSetCookies(response))
    for (const attribute of [/HttpOnly/i, /SameSite=Lax/i, /Path=\//i]) {
      assert.match(created.header, attribute)
    }
    assert.equal(/;\s*Secure/i.test(created.header), false, 'development over HTTP must not mark cookie Secure')
    assert.ok(backendRequests.some((request) =>
      request.method === 'POST'
      && request.url === '/api/auth/login'
      && request.authorization === undefined))
  })

  await t.test('an older API 401 cannot delete a cookie created by a newer login', async () => {
    const cookieA = authCookie(getSetCookies(await login())).cookie
    slow401Gate = deferred()
    const staleResponsePromise = requestApp('/api/backend/resource/slow-401', {
      headers: { cookie: cookieA },
    })

    await waitFor(
      () => backendRequests.some((request) => request.url === '/api/resource/slow-401'),
      'mock Backend did not receive stale API request',
    )

    const newerLogin = await login()
    assert.equal(newerLogin.status, 200)
    const cookieB = authCookie(getSetCookies(newerLogin)).cookie
    slow401Gate.resolve()

    const staleResponse = await staleResponsePromise
    assert.equal(staleResponse.status, 401)
    assert.equal(hasAuthCookieMutation(staleResponse), false)
    assert.notEqual(cookieA, cookieB)
  })

  await t.test('an invalid session returns 401 and clears the auth cookie', async () => {
    const oldCookie = authCookie(getSetCookies(await login())).cookie
    const response = await requestApp('/api/auth/session', { headers: { cookie: oldCookie } })
    assert.equal(response.status, 401)
    const deleted = authCookie(getSetCookies(response)).header
    for (const attribute of [/Max-Age=0/i, /Expires=Thu, 01 Jan 1970/i, /HttpOnly/i, /SameSite=Lax/i, /Path=\//i]) {
      assert.match(deleted, attribute)
    }
  })

  await t.test('session verification preserves cookies for 403, 500, and network failures', async () => {
    for (const behavior of [
      { status: 403 },
      { status: 500 },
      { networkError: true },
    ]) {
      sessionBehavior = behavior
      const sessionCookie = authCookie(getSetCookies(await login())).cookie
      const response = await requestApp('/api/auth/session', {
        headers: { cookie: sessionCookie },
      })
      assert.equal(response.status, behavior.networkError ? 502 : behavior.status)
      assert.equal(hasAuthCookieMutation(response), false)
    }
    sessionBehavior = { status: 401 }
  })

  await t.test('session checks serialize with login so an older check cannot clear a newer login', async () => {
    const startingCookie = authCookie(getSetCookies(await login())).cookie
    const gate = deferred()
    sessionGate = gate
    const requestLock = lockProvider()
    let loginStarted = false
    let sessionResponse
    let loginResponse

    const sessionCheck = withAuthSessionCheck(async () => {
      sessionResponse = await requestApp('/api/auth/session', {
        headers: { cookie: startingCookie },
      })
    }, requestLock)

    await waitFor(
      () => backendRequests.some((request) =>
        request.url === '/api/users/me'
        && request.authorization === `Bearer ${startingCookie.slice('auth-token='.length)}`),
      'session check did not reach local Backend',
    )

    const newerLogin = withAuthCookieMutation('login', async () => {
      loginStarted = true
      loginResponse = await login()
    }, requestLock)

    await delay(50)
    assert.equal(loginStarted, false)
    gate.resolve()
    await Promise.all([sessionCheck, newerLogin])
    sessionGate = null

    assert.equal(sessionResponse.status, 401)
    assert.equal(loginResponse.status, 200)
    assert.equal(hasAuthCookieMutation(sessionResponse), true)
    assert.equal(hasAuthCookieMutation(loginResponse), true)
    assert.notEqual(
      startingCookie,
      authCookie(getSetCookies(loginResponse)).cookie,
    )
  })

  await t.test('logout sends the HttpOnly cookie JWT and clears cookies only on 200 or 401', async () => {
    const sessionCookie = authCookie(getSetCookies(await login()))
    const success = await logout(sessionCookie.cookie)
    assert.equal(success.status, 200)
    assert.deepEqual(await success.json(), { success: true })

    const sentLogout = backendRequests.findLast((request) => request.url === '/api/auth/logout')
    assert.ok(sentLogout?.authorization === `Bearer ${sessionCookie.cookie.slice('auth-token='.length)}`)
    const deleted = authCookie(getSetCookies(success)).header
    for (const attribute of [/Max-Age=0/i, /Expires=Thu, 01 Jan 1970/i, /HttpOnly/i, /SameSite=Lax/i, /Path=\//i]) {
      assert.match(deleted, attribute)
    }

    const invalidSessionCookie = authCookie(getSetCookies(await login()))
    logoutBehavior = { status: 401 }
    const unauthorized = await logout(invalidSessionCookie.cookie)
    assert.equal(unauthorized.status, 200)
    assert.deepEqual(await unauthorized.json(), { success: true })
    assert.equal(hasAuthCookieMutation(unauthorized), true)
  })

  await t.test('network failures and 5xx do not report logout success or clear cookies', async () => {
    const currentCookie = authCookie(getSetCookies(await login())).cookie

    logoutBehavior = { status: 500 }
    const serverError = await logout(currentCookie)
    assert.equal(serverError.status, 500)
    assert.equal(hasAuthCookieMutation(serverError), false)

    logoutBehavior = { networkError: true }
    const networkError = await logout(currentCookie)
    assert.equal(networkError.status, 502)
    assert.equal(hasAuthCookieMutation(networkError), false)
  })

  await t.test('simulated tabs serialize concurrent logout and login cookie mutations', async () => {
    const startingCookie = authCookie(getSetCookies(await login())).cookie
    const requestLock = lockProvider()
    const gate = deferred()
    logoutGate = gate
    logoutBehavior = { status: 401 }
    const previousLogoutCount = backendRequests.filter((request) => request.url === '/api/auth/logout').length
    const completionOrder = []
    let loginStarted = false
    let logoutResponse
    let loginResponse

    const tabALogout = withAuthCookieMutation('logout', async () => {
      logoutResponse = await logout(startingCookie)
      completionOrder.push('logout')
    }, requestLock)
    await waitFor(
      () => backendRequests.filter((request) => request.url === '/api/auth/logout').length > previousLogoutCount,
      'logout did not reach local Backend',
    )

    const tabBLogin = withAuthCookieMutation('login', async () => {
      loginStarted = true
      loginResponse = await login()
      completionOrder.push('login')
    }, requestLock)

    await delay(50)
    assert.equal(loginStarted, false)
    gate.resolve()
    await Promise.all([tabALogout, tabBLogin])
    logoutGate = null
    assert.equal(logoutResponse.status, 200)
    assert.equal(loginResponse.status, 200)
    assert.equal(hasAuthCookieMutation(logoutResponse), true)
    const clearedCookie = authCookie(getSetCookies(logoutResponse)).header
    const replacementCookie = authCookie(getSetCookies(loginResponse)).cookie
    assert.match(clearedCookie, /Max-Age=0/i)
    assert.notEqual(startingCookie, replacementCookie)
    assert.deepEqual(completionOrder, ['logout', 'login'])
  })

  await t.test('the Next server has the external-network block installed', () => {
    assert.ok(appOutput.includes('[local-only-network] Next test child guard active'))
  })
})
