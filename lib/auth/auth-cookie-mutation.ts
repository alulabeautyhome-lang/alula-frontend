export type AuthCookieMutationKind = 'login' | 'logout'
export type AuthCookieMutationPhase = 'start' | 'end'

export interface AuthCookieMutationEvent {
  kind: AuthCookieMutationKind
  phase: AuthCookieMutationPhase
  local: boolean
  succeeded?: boolean
}

export type AuthCookieLockRequest = <T>(
  name: string,
  callback: () => Promise<T>,
) => Promise<T>

const LOCK_NAME = 'al-ula-auth-cookie-mutation'
const EVENT_NAME = 'auth:cookie-mutation'
const TAB_ID = typeof crypto !== 'undefined' && 'randomUUID' in crypto
  ? crypto.randomUUID()
  : `tab-${Date.now()}-${Math.random()}`

let channel: BroadcastChannel | null = null

function ensureChannel() {
  if (typeof BroadcastChannel === 'undefined') return

  channel ??= new BroadcastChannel(LOCK_NAME)
  channel.onmessage = (event: MessageEvent<AuthCookieMutationEvent & { source?: string }>) => {
    if (event.data.source === TAB_ID) return

    window.dispatchEvent(new CustomEvent<AuthCookieMutationEvent>(EVENT_NAME, {
      detail: { ...event.data, local: false },
    }))
  }
}

function publishMutation(
  kind: AuthCookieMutationKind,
  phase: AuthCookieMutationPhase,
  succeeded?: boolean,
) {
  const detail: AuthCookieMutationEvent = {
    kind,
    phase,
    local: true,
    succeeded,
  }
  window.dispatchEvent(new CustomEvent<AuthCookieMutationEvent>(EVENT_NAME, { detail }))

  if (channel) {
    channel.postMessage({ ...detail, local: false, source: TAB_ID })
  }
}

export function subscribeToAuthCookieMutations(
  listener: (event: AuthCookieMutationEvent) => void,
): () => void {
  if (typeof window === 'undefined') return () => { }

  ensureChannel()
  const handler = (event: Event) => listener((event as CustomEvent<AuthCookieMutationEvent>).detail)
  window.addEventListener(EVENT_NAME, handler)
  return () => window.removeEventListener(EVENT_NAME, handler)
}

function getBrowserLockRequest(): AuthCookieLockRequest {
  if (typeof navigator === 'undefined' || !navigator.locks) {
    throw new Error('Secure cross-tab session coordination is unavailable')
  }

  return <T>(name: string, callback: () => Promise<T>) =>
    navigator.locks.request(name, { mode: 'exclusive' }, callback)
}

export async function withAuthCookieMutation<T>(
  kind: AuthCookieMutationKind,
  operation: () => Promise<T>,
  requestLock?: AuthCookieLockRequest,
): Promise<T> {
  if (typeof window === 'undefined' && !requestLock) return operation()

  if (typeof window !== 'undefined') ensureChannel()
  return (requestLock ?? getBrowserLockRequest())(LOCK_NAME, async () => {
    if (typeof window !== 'undefined') publishMutation(kind, 'start')
    let succeeded = false
    try {
      const result = await operation()
      succeeded = true
      return result
    } finally {
      if (typeof window !== 'undefined') publishMutation(kind, 'end', succeeded)
    }
  })
}

export async function withAuthSessionCheck<T>(
  operation: () => Promise<T>,
  requestLock?: AuthCookieLockRequest,
): Promise<T> {
  if (typeof window === 'undefined' && !requestLock) return operation()

  return (requestLock ?? getBrowserLockRequest())(LOCK_NAME, operation)
}
