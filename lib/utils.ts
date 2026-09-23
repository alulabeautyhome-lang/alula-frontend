import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely formats a booking date string or Date object to Arabic locale string.
 * Handles ISO strings ('2026-09-25T00:00:00.000Z'), YYYY-MM-DD strings ('2026-09-25'),
 * and invalid/null dates gracefully without crashing or showing 'Invalid Date'.
 */
export function formatBookingDate(dateInput?: string | null | Date): string {
  if (!dateInput) return 'تاريخ غير محدد'
  try {
    let dateObj: Date

    if (dateInput instanceof Date) {
      dateObj = dateInput
    } else if (typeof dateInput === 'string') {
      const trimmed = dateInput.trim()
      // If pure YYYY-MM-DD format (10 chars without T), add T00:00:00 for local date parsing
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        dateObj = new Date(`${trimmed}T00:00:00`)
      } else {
        // ISO string or full datetime string
        dateObj = new Date(trimmed)
      }
    } else {
      dateObj = new Date(dateInput)
    }

    if (isNaN(dateObj.getTime())) {
      // Fallback: try extracting YYYY-MM-DD from the string if present
      if (typeof dateInput === 'string' && dateInput.length >= 10) {
        const ymdMatch = dateInput.match(/\d{4}-\d{2}-\d{2}/)
        if (ymdMatch) {
          const fallbackObj = new Date(`${ymdMatch[0]}T00:00:00`)
          if (!isNaN(fallbackObj.getTime())) {
            return fallbackObj.toLocaleDateString('ar-SA', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          }
        }
      }
      return String(dateInput)
    }

    return dateObj.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return String(dateInput || 'تاريخ غير محدد')
  }
}

/**
 * Safely extracts the error message sent from the backend API or thrown by HTTP client.
 * Avoids replacing actual backend error messages with generic hardcoded strings.
 */
export function getErrorMessage(error: unknown, fallbackMessage: string = 'حدث خطأ غير متوقع'): string {
  if (!error) return fallbackMessage

  if (typeof error === 'object' && error !== null) {
    const errObj = error as Record<string, any>

    // 1. Direct message property (HttpError or Error)
    const msg = errObj.message ?? errObj.error ?? errObj.response?.data?.message
    if (Array.isArray(msg)) {
      const filtered = msg.filter(Boolean)
      if (filtered.length > 0) return filtered.join(', ')
    }
    if (typeof msg === 'string' && msg.trim()) {
      return msg.trim()
    }

    // 2. NestJS or Axios error structure
    if (errObj.response?.data) {
      const data = errObj.response.data
      if (typeof data === 'string' && data.trim()) return data.trim()
      if (typeof data === 'object' && data !== null) {
        const nestedMsg = data.message ?? data.error
        if (Array.isArray(nestedMsg)) {
          const filtered = nestedMsg.filter(Boolean)
          if (filtered.length > 0) return filtered.join(', ')
        }
        if (typeof nestedMsg === 'string' && nestedMsg.trim()) {
          return nestedMsg.trim()
        }
      }
    }
  }

  if (typeof error === 'string' && error.trim()) {
    return error.trim()
  }

  return fallbackMessage
}
