import type { LoginUser } from '@/lib/api/services/auth/auth.types'

export function getAuthenticatedHomePath(user: LoginUser): string {
  const role = user.role?.toUpperCase()
  const providerStatus = user.providerStatus?.toUpperCase()

  if (role === 'ADMIN') return '/admin'
  if (role === 'PROVIDER') {
    if (providerStatus === 'PENDING') return '/register/pending'
    if (providerStatus === 'APPROVED') return '/provider/dashboard'
    return '/provider/profile'
  }
  return '/'
}
