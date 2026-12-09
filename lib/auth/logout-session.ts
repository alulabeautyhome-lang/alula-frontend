export async function requestSessionLogout(fetcher: typeof fetch = fetch): Promise<void> {
  const response = await fetcher('/api/auth/session', {
    method: 'DELETE',
    credentials: 'same-origin',
  })

  if (!response.ok) {
    throw new Error(`Logout request failed with status ${response.status}`)
  }

  const result = await response.json() as { success?: unknown }
  if (result.success !== true) {
    throw new Error('Logout response did not confirm session removal')
  }
}
