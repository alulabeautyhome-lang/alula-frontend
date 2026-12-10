import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MAX_TERMS_PDF_SIZE,
  uploadTermsPdf,
  validateTermsPdf,
} from '../lib/terms-pdf-validation.ts'

function makeFile(size, contents, type = 'application/pdf') {
  const blob = new Blob([contents], { type })
  return {
    name: 'document.pdf',
    type,
    size,
    slice: (...args) => blob.slice(...args),
  }
}

test('accepts a PDF below the limit and exactly at 10 MiB', async () => {
  const pdfBelowLimit = makeFile(MAX_TERMS_PDF_SIZE - 1, '%PDF-1.7')
  const pdfAtLimit = makeFile(MAX_TERMS_PDF_SIZE, '%PDF-1.7')

  assert.equal(await validateTermsPdf(pdfBelowLimit), null)
  assert.equal(await validateTermsPdf(pdfAtLimit), null)
})

test('rejects a PDF above 10 MiB before reading its contents', async () => {
  let contentsRead = false
  const oversized = {
    size: MAX_TERMS_PDF_SIZE + 1,
    slice() {
      contentsRead = true
      return new Blob(['%PDF-1.7'])
    },
  }

  assert.equal(
    await validateTermsPdf(oversized),
    'حجم الملف يتجاوز الحد الأقصى المسموح (10 MB).',
  )
  assert.equal(contentsRead, false)
})

test('checks PDF signature rather than trusting filename or MIME type', async () => {
  const spoofedPdf = makeFile(32, 'not a PDF document', 'application/pdf')
  const mislabeledPdf = makeFile(32, '%PDF-1.7', 'text/plain')

  assert.equal(await validateTermsPdf(spoofedPdf), 'يرجى اختيار ملف PDF صالح.')
  assert.equal(await validateTermsPdf(mislabeledPdf), null)
})

test('invalid files never invoke the upload request', async () => {
  let requests = 0
  const upload = async () => {
    requests += 1
    return 'uploaded'
  }
  const invalidPdf = await uploadTermsPdf(makeFile(32, 'not a PDF'), upload)
  const oversizedPdf = await uploadTermsPdf(
    makeFile(MAX_TERMS_PDF_SIZE + 1, '%PDF-1.7'),
    upload,
  )

  assert.deepEqual(invalidPdf, { ok: false, error: 'يرجى اختيار ملف PDF صالح.' })
  assert.deepEqual(oversizedPdf, {
    ok: false,
    error: 'حجم الملف يتجاوز الحد الأقصى المسموح (10 MB).',
  })
  assert.equal(requests, 0)
})

test('valid files invoke upload and backend errors propagate without success data', async () => {
  const file = makeFile(32, '%PDF-1.7')
  let requests = 0
  const successful = await uploadTermsPdf(file, async (uploadedFile) => {
    requests += 1
    assert.equal(uploadedFile, file)
    return { version: 3 }
  })

  assert.deepEqual(successful, { ok: true, data: { version: 3 } })
  assert.equal(requests, 1)

  const backendError = new Error('upload failed')
  await assert.rejects(uploadTermsPdf(file, async () => { throw backendError }), backendError)
})
