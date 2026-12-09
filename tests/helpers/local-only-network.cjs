const dns = require('node:dns')
const net = require('node:net')

const isLoopback = (hostname) =>
  hostname === 'localhost'
  || hostname === '::1'
  || hostname === '::ffff:127.0.0.1'
  || /^127(?:\.\d{1,3}){3}$/.test(hostname)

const blocked = (hostname) => {
  console.error('[local-only-network] blocked non-local network access')
  return new Error(`Integration test blocked non-local network access: ${hostname}`)
}

const originalFetch = globalThis.fetch
globalThis.fetch = async (input, init) => {
  const url = new URL(
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.href
        : input.url,
  )
  if (!isLoopback(url.hostname)) throw blocked(url.hostname)
  return originalFetch(input, init)
}

const originalConnect = net.Socket.prototype.connect
net.Socket.prototype.connect = function (...args) {
  const options = typeof args[0] === 'object' ? args[0] : { host: args[1] }
  const hostname = options.host || options.hostname
  if (hostname && !isLoopback(hostname)) throw blocked(hostname)
  return originalConnect.apply(this, args)
}

const originalLookup = dns.lookup
dns.lookup = function (hostname, options, callback) {
  if (isLoopback(hostname)) return originalLookup.call(this, hostname, options, callback)
  const done = typeof options === 'function' ? options : callback
  if (typeof done === 'function') {
    queueMicrotask(() => done(blocked(hostname)))
    return
  }
  throw blocked(hostname)
}

const originalPromiseLookup = dns.promises.lookup.bind(dns.promises)
dns.promises.lookup = async (hostname, options) => {
  if (!isLoopback(hostname)) throw blocked(hostname)
  return originalPromiseLookup(hostname, options)
}

process.env.FE13_LOCAL_NETWORK_GUARD = 'enabled'
if (process.env.FE13_NEXT_TEST_CHILD === '1') {
  console.error('[local-only-network] Next test child guard active')
}
