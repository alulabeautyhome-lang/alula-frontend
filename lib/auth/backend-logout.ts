export function requestBackendLogout(
  backendUrl: string,
  token: string,
  fetcher: typeof fetch = fetch,
): Promise<Response> {
  return fetcher(`${backendUrl.replace(/\/+$/, '')}/auth/logout`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
    redirect: 'manual',
  })
}
