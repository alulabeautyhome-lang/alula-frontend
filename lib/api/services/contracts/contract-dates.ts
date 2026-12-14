const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function isValidContractDate(value: string): boolean {
  if (!DATE_ONLY_PATTERN.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  if (month < 1 || month > 12) return false

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return day >= 1 && day <= daysInMonth[month - 1]
}

export function buildCreateContractFormData(
  title: string,
  startDate: string,
  endDate: string,
  file: File,
): FormData {
  if (!isValidContractDate(startDate)) {
    throw new Error('تاريخ بداية العقد غير صالح؛ استخدم صيغة YYYY-MM-DD')
  }
  if (!isValidContractDate(endDate)) {
    throw new Error('تاريخ نهاية العقد غير صالح؛ استخدم صيغة YYYY-MM-DD')
  }
  if (endDate < startDate) {
    throw new Error('تاريخ نهاية العقد يجب ألا يسبق تاريخ البداية')
  }

  const formData = new FormData()
  formData.append('title', title)
  formData.append('startDate', startDate)
  formData.append('endDate', endDate)
  formData.append('file', file)
  return formData
}

/** Backend stores inclusive Riyadh end dates as the next Riyadh midnight (exclusive). */
export function formatInclusiveContractEndDate(value?: string | null): string | null {
  if (!value) return null

  const instant = new Date(value)
  if (Number.isNaN(instant.getTime())) return null

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant)
  const dateParts = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  const inclusiveDay = new Date(Date.UTC(
    Number(dateParts.year),
    Number(dateParts.month) - 1,
    Number(dateParts.day) - 1,
    12,
  ))
  return inclusiveDay.toISOString().slice(0, 10)
}
