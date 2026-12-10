export const MAX_TERMS_PDF_SIZE = 10 * 1024 * 1024

const PDF_SIGNATURE = new TextEncoder().encode('%PDF-')
const PDF_HEADER_SCAN_BYTES = 1024

export async function validateTermsPdf(
  file: Pick<File, 'size' | 'slice'>,
): Promise<string | null> {
  if (file.size > MAX_TERMS_PDF_SIZE) {
    return 'حجم الملف يتجاوز الحد الأقصى المسموح (10 MB).'
  }

  const header = new Uint8Array(
    await file.slice(0, PDF_HEADER_SCAN_BYTES).arrayBuffer(),
  )

  for (let offset = 0; offset <= header.length - PDF_SIGNATURE.length; offset += 1) {
    if (PDF_SIGNATURE.every((byte, index) => header[offset + index] === byte)) {
      return null
    }
  }

  return 'يرجى اختيار ملف PDF صالح.'
}

export async function uploadTermsPdf<T>(
  file: File,
  upload: (file: File) => Promise<T>,
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const error = await validateTermsPdf(file)
  if (error) return { ok: false, error }

  return { ok: true, data: await upload(file) }
}
