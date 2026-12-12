const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', '12345678', '123456789',
  'qwerty123', 'letmein', 'welcome1', 'iloveyou', 'admin123',
])

export function getPasswordPolicyError(password: string): string | null {
  if (password.length < 8) return 'كلمة المرور يجب أن تكون ٨ أحرف على الأقل'
  if (new TextEncoder().encode(password).length > 72) {
    return 'يجب ألا يتجاوز حجم كلمة المرور ٧٢ بايتًا'
  }

  const normalized = password.toLowerCase()
  if (COMMON_PASSWORDS.has(normalized)) return 'اختاري كلمة مرور غير شائعة وأكثر صعوبة في التخمين'
  if (/(.)\1{5,}/u.test(normalized)) return 'تجنبي تكرار الحرف أو الرقم نفسه مرات كثيرة'
  const sequences = ['0123456789', '1234567890', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']
  if (sequences.some((sequence) => {
    const reverse = [...sequence].reverse().join('')
    return [...sequence, ...reverse].some((source) =>
      [...source].some((_, index) => source.slice(index, index + 6).length === 6 && normalized.includes(source.slice(index, index + 6))),
    )
  })) return 'تجنبي الكلمات أو التسلسلات الشائعة في كلمة المرور'
  return null
}
