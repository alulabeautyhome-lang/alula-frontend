import test from 'node:test'
import assert from 'node:assert/strict'
import { getErrorMessage } from '../lib/utils.ts'
import { HttpError } from '../lib/api/http/http.error.ts'

test('Scenario 1: Backend rejects booking with a readable string message', () => {
  const fallback = 'فشل إنشاء الحجز، يرجى المحاولة مرة أخرى'

  // Direct HttpError with readable Arabic message
  const err1 = new HttpError({
    message: 'هذا الوقت محجوز بالفعل، يرجى اختيار وقت آخر',
    status: 400,
  })
  assert.equal(getErrorMessage(err1, fallback), 'هذا الوقت محجوز بالفعل، يرجى اختيار وقت آخر')

  // HttpError with nested details message
  const err2 = new HttpError({
    message: 'Something went wrong while processing the request',
    status: 400,
    details: { message: 'الخدمة غير متوفرة في تاريخ اليوم' },
  })
  assert.equal(getErrorMessage(err2, fallback), 'الخدمة غير متوفرة في تاريخ اليوم')

  // Axios-style legacy error object
  const err3 = {
    response: {
      data: {
        message: 'الخبيرة في إجازة أسبوعية في هذا اليوم',
      },
    },
  }
  assert.equal(getErrorMessage(err3, fallback), 'الخبيرة في إجازة أسبوعية في هذا اليوم')
})

test('Scenario 2: Backend returns validation messages as an array', () => {
  const fallback = 'فشل إنشاء الحجز، يرجى المحاولة مرة أخرى'

  // Array of string validation messages in details
  const err1 = new HttpError({
    message: 'Validation failed',
    status: 422,
    details: {
      message: ['التاريخ غير متاح', 'الوقت المحدد غير صالح'],
    },
  })
  assert.equal(getErrorMessage(err1, fallback), 'التاريخ غير متاح، الوقت المحدد غير صالح')

  // Array of validation error objects in details
  const err2 = new HttpError({
    message: 'Bad Request',
    status: 400,
    details: [
      { message: 'يجب اختيار مزودة خدمة معتمدة' },
      { message: 'يجب تحديد وقت صحيح' },
    ],
  })
  assert.equal(getErrorMessage(err2, fallback), 'يجب اختيار مزودة خدمة معتمدة، يجب تحديد وقت صحيح')

  // Direct array on message property
  const err3 = {
    message: ['خدمة غير مفعلة', 'المدينة خارج نطاق التغطية'],
  }
  assert.equal(getErrorMessage(err3, fallback), 'خدمة غير مفعلة، المدينة خارج نطاق التغطية')
})

test('Scenario 3: Network or server error without a usable message uses safe fallback', () => {
  const fallback = 'فشل إنشاء الحجز، يرجى المحاولة مرة أخرى'

  // Null/undefined error
  assert.equal(getErrorMessage(null, fallback), fallback)
  assert.equal(getErrorMessage(undefined, fallback), fallback)

  // Empty error object
  assert.equal(getErrorMessage({}, fallback), fallback)

  // Generic HTTP client placeholder message
  const err1 = new HttpError({
    message: 'Something went wrong while processing the request',
    status: 500,
  })
  assert.equal(getErrorMessage(err1, fallback), fallback)

  // Browser fetch failures
  const err2 = new Error('Failed to fetch')
  assert.equal(getErrorMessage(err2, fallback), fallback)

  const err3 = new Error('NetworkError when attempting to fetch resource.')
  assert.equal(getErrorMessage(err3, fallback), fallback)

  // Generic 500 status text
  const err4 = new Error('Internal Server Error')
  assert.equal(getErrorMessage(err4, fallback), fallback)
})

test('Scenario 4: Security and internal details protection', () => {
  const fallback = 'حدث خطأ في النظام'

  // Raw HTML error page from gateway (e.g. 502 Bad Gateway)
  const errHtml = new HttpError({
    message: '<html><body>502 Bad Gateway</body></html>',
    status: 502,
  })
  assert.equal(getErrorMessage(errHtml, fallback), fallback)

  // Internal stack trace / Prisma / database error
  const errStack = new Error('PrismaClientKnownRequestError: Unique constraint failed at QueryEngine.run (/node_modules/...)')
  assert.equal(getErrorMessage(errStack, fallback), fallback)

  // Error containing tokens or authorization headers
  const errToken = new Error('Unauthorized: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.token secret=1234')
  assert.equal(getErrorMessage(errToken, fallback), fallback)
})

test('Scenario 5: HttpError backward compatibility with response getter', () => {
  const httpErr = new HttpError({
    message: 'هذا الوقت غير متاح',
    status: 409,
    details: { message: 'هذا الوقت غير متاح', code: 'SLOT_CONFLICT' },
  })

  // Should satisfy Axios-style access
  assert.equal(httpErr.response?.status, 409)
  assert.equal(httpErr.response?.data?.message, 'هذا الوقت غير متاح')
  assert.equal(httpErr.response?.data?.code, 'SLOT_CONFLICT')
})
