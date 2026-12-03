export function getEmailVerificationToken(hash: string): string | null {
  return new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash).get('token')
}

export function getEmailVerificationCleanUrl(pathname: string, search: string): string {
  return `${pathname}${search}`
}
