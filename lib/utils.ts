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

const GENERIC_OR_SENSITIVE_PATTERNS = [
  /^something went wrong/i,
  /^internal server error/i,
  /^failed to fetch/i,
  /^network\s*error/i,
  /^network request failed/i,
  /^load failed/i,
  /^bad gateway/i,
  /^service unavailable/i,
  /^gateway timeout/i,
  /^unknown error/i,
  /^http error/i,
  /^error\b/i,
  /^undefined$/i,
  /^null$/i,
  /^\[object Object\]$/i,
]

function sanitizeMessage(msg: unknown): string | null {
  if (typeof msg !== 'string') return null
  const trimmed = msg.trim()
  if (!trimmed) return null
  // Guard against raw HTML pages returned by web servers or gateways
  if (trimmed.startsWith('<') || /<html|<!DOCTYPE/i.test(trimmed)) return null
  // Guard against internal server stack traces and runtime details
  if (/(at\s+[a-zA-Z0-9_$.]+\s*\(|node_modules|PrismaClient|SQLSTATE|ECONNREFUSED|ENOTFOUND)/i.test(trimmed)) return null
  // Guard against sensitive authorization tokens or credentials
  if (/(bearer\s+[a-z0-9._-]+|password\s*[:=]|secret\s*[:=])/i.test(trimmed)) return null
  // Guard against generic English technical placeholders
  for (const pattern of GENERIC_OR_SENSITIVE_PATTERNS) {
    if (pattern.test(trimmed)) return null
  }
  return trimmed
}

function extractFromArray(arr: unknown): string | null {
  if (!Array.isArray(arr)) return null
  const collected: string[] = []
  for (const item of arr) {
    if (typeof item === 'string') {
      const s = sanitizeMessage(item)
      if (s) collected.push(s)
    } else if (item && typeof item === 'object') {
      const rec = item as Record<string, unknown>
      const nested = sanitizeMessage(rec.message ?? rec.msg ?? rec.error)
      if (nested) collected.push(nested)
    }
  }
  if (collected.length === 0) return null
  // Deduplicate and join using Arabic comma
  return Array.from(new Set(collected)).join('، ')
}

/**
 * Safely extracts the error message sent from the backend API or thrown by HTTP client.
 * Handles readable strings, arrays of validation messages, and sanitizes technical stack traces.
 */
export function getErrorMessage(error: unknown, fallbackMessage: string = 'حدث خطأ غير متوقع'): string {
  if (!error) return fallbackMessage

  if (typeof error === 'string') {
    return sanitizeMessage(error) ?? fallbackMessage
  }

  if (typeof error === 'object' && error !== null) {
    const errObj = error as Record<string, any>

    // 1. Details or custom error payload (often contains detailed validation messages)
    if (errObj.details) {
      if (Array.isArray(errObj.details)) {
        const fromArray = extractFromArray(errObj.details)
        if (fromArray) return fromArray
      } else if (typeof errObj.details === 'object' && errObj.details !== null) {
        const d = errObj.details
        const fromArray = extractFromArray(d.message) ?? extractFromArray(d.errors)
        if (fromArray) return fromArray

        const s = sanitizeMessage(d.message ?? d.error)
        if (s) return s
      } else {
        const s = sanitizeMessage(errObj.details)
        if (s) return s
      }
    }

    // 2. Direct message property (HttpError, Error, or API response)
    const directMsg = errObj.message ?? errObj.error
    if (Array.isArray(directMsg)) {
      const fromArray = extractFromArray(directMsg)
      if (fromArray) return fromArray
    } else {
      const s = sanitizeMessage(directMsg)
      if (s) return s
    }

    // 3. NestJS or Axios error structure (response.data)
    if (errObj.response?.data) {
      const data = errObj.response.data
      if (typeof data === 'string') {
        const s = sanitizeMessage(data)
        if (s) return s
      } else if (typeof data === 'object' && data !== null) {
        const fromArray = extractFromArray(data.message) ?? extractFromArray(data.errors)
        if (fromArray) return fromArray

        const s = sanitizeMessage(data.message ?? data.error)
        if (s) return s
      }
    }

    // 4. Fallback data property
    if (errObj.data) {
      if (typeof errObj.data === 'string') {
        const s = sanitizeMessage(errObj.data)
        if (s) return s
      } else if (typeof errObj.data === 'object' && errObj.data !== null) {
        const fromArray = extractFromArray(errObj.data.message) ?? extractFromArray(errObj.data.errors)
        if (fromArray) return fromArray

        const s = sanitizeMessage(errObj.data.message ?? errObj.data.error)
        if (s) return s
      }
    }
  }

  return fallbackMessage
}

/** Return a safe Arabic fallback when the API exposes an untranslated English message. */
export function getArabicErrorMessage(error: unknown, fallbackMessage: string = 'حدث خطأ غير متوقع'): string {
  const message = getErrorMessage(error, fallbackMessage)
  return /[A-Za-z]/.test(message) ? fallbackMessage : message
}

/**
 * Normalizes document/PDF file URLs for viewing/downloading
 */
export function getFileUrl(url: string | null | undefined): string {
  if (!url) return '#'
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) {
    return url
  }
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || ''
  const origin = apiUrl ? apiUrl.replace(/\/api\/?$/, '') : (typeof window !== 'undefined' ? window.location.origin : '')
  return `${origin}${url.startsWith('/') ? '' : '/'}${url}`
}

