export async function runProfileImageMutation<T>(
  inProgress: { current: boolean },
  setLoading: (loading: boolean) => void,
  operation: () => Promise<T>,
  onSuccess: (result: T) => void,
  onError: (error: unknown) => void,
): Promise<void> {
  if (inProgress.current) return

  inProgress.current = true
  setLoading(true)

  try {
    let result: T
    try {
      result = await operation()
    } catch (error) {
      onError(error)
      return
    }

    onSuccess(result)
  } finally {
    inProgress.current = false
    setLoading(false)
  }
}

export function getProfileImageErrorMessage(
  error: unknown,
  fallback: string,
  formatError: (error: unknown, fallback: string) => string,
): string {
  if (
    typeof error === 'object'
    && error !== null
    && 'status' in error
    && error.status === 413
  ) {
    return 'حجم الصورة كبير جدًا. اختاري صورة أصغر.'
  }

  return formatError(error, fallback)
}
