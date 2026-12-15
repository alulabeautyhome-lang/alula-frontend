'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  Users,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Search,
  RefreshCw,
  FileCheck,
  UserCheck,
} from 'lucide-react'
import {
  getAllTerms,
  getTermsAcceptances,
  uploadTerms,
  createTextTerms,
} from '@/lib/api/services/terms/terms-service'
import { uploadTermsPdf } from '@/lib/terms-pdf-validation'
import type {
  Terms,
  TermsAcceptancesResponse,
} from '@/lib/api/services/terms/terms-type'
import { getArabicErrorMessage as getErrorMessage } from '@/lib/utils'
import { PaginationControls } from '@/components/ui/pagination-controls'
import type { PaginationMeta } from '@/lib/api/pagination'
import { readAcceptances } from '@/lib/api/pagination'

export function TermsManagement() {
  const [termsList, setTermsList] = useState<Terms[]>([])
  const [loadingTerms, setLoadingTerms] = useState<boolean>(true)
  const [termsError, setTermsError] = useState<string>('')

  // Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState<boolean>(false)
  const [uploadError, setUploadError] = useState<string>('')
  const [uploadSuccess, setUploadSuccess] = useState<string>('')
  const [termsContent, setTermsContent] = useState('')
  const [savingText, setSavingText] = useState(false)
  const [validatingFile, setValidatingFile] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fileValidationId = useRef(0)
  const uploadInProgress = useRef(false)

  // Selected Version Acceptances State
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null)
  const [acceptancesData, setAcceptancesData] = useState<TermsAcceptancesResponse | null>(null)
  const [loadingAcceptances, setLoadingAcceptances] = useState<boolean>(false)
  const [acceptancesError, setAcceptancesError] = useState<string>('')
  const [userSearchQuery, setUserSearchQuery] = useState<string>('')
  const [acceptancesPage, setAcceptancesPage] = useState(1)
  const acceptanceRequestId = useRef(0)

  const fetchTerms = async () => {
    try {
      setLoadingTerms(true)
      setTermsError('')
      const response = await getAllTerms()
      // Sort terms descending by version
      const sorted = [...response.items].sort((a, b) => b.version - a.version)
      setTermsList(sorted)

      // Automatically select the active version or latest version if none selected
      if (sorted.length > 0 && selectedVersion === null) {
        const active = sorted.find((t) => t.isActive) ?? sorted[0]
        handleSelectVersion(active.version)
      }
    } catch (error) {
      console.error('Failed to fetch terms list:', error)
      setTermsError(getErrorMessage(error, 'تعذر تحميل قائمة الشروط والأحكام.'))
    } finally {
      setLoadingTerms(false)
    }
  }

  useEffect(() => {
    fetchTerms()
  }, [])

  const handleSelectVersion = async (version: number, page = 1) => {
    if (version !== selectedVersion) setUserSearchQuery('')
    const requestId = ++acceptanceRequestId.current
    setSelectedVersion(version)
    setAcceptancesPage(page)
    setLoadingAcceptances(true)
    setAcceptancesError('')
    try {
      const data = await getTermsAcceptances(version, { page })
      if (requestId !== acceptanceRequestId.current) return
      setAcceptancesData(data)
    } catch (error) {
      if (requestId !== acceptanceRequestId.current) return
      console.error(`Failed to fetch acceptances for version ${version}:`, error)
      setAcceptancesError(
        getErrorMessage(error, `تعذر تحميل بيانات الموافقين على الإصدار ${version}.`)
      )
      setAcceptancesData(null)
    } finally {
      if (requestId === acceptanceRequestId.current) setLoadingAcceptances(false)
    }
  }

  const acceptanceMeta: PaginationMeta | null = acceptancesData?.meta ?? null

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget
    const file = input.files?.[0]
    setUploadError('')
    setUploadSuccess('')
    if (!file) return

    const validationId = ++fileValidationId.current
    setValidatingFile(true)
    try {
      const result = await uploadTermsPdf(file, async () => file)
      if (validationId !== fileValidationId.current) return

      if (!result.ok) {
        setUploadError(result.error)
        input.value = ''
        return
      }

      setSelectedFile(file)
    } catch {
      if (validationId === fileValidationId.current) {
        setUploadError('يرجى اختيار ملف PDF صالح.')
        input.value = ''
      }
    } finally {
      if (validationId === fileValidationId.current) setValidatingFile(false)
    }
  }

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (uploadInProgress.current || validatingFile) return
    if (!selectedFile) {
      setUploadError('يرجى اختيار ملف PDF لرفعه.')
      return
    }

    uploadInProgress.current = true
    setUploading(true)
    setUploadError('')
    setUploadSuccess('')

    try {
      const result = await uploadTermsPdf(selectedFile, uploadTerms)
      if (!result.ok) {
        setUploadError(result.error)
        return
      }

      const newTerms = result.data
      setUploadSuccess(`تم رفع النسخة الجديدة v${newTerms.version} بنجاح!`)
      setSelectedFile(null)
      // Reset file input element
      if (fileInputRef.current) fileInputRef.current.value = ''

      // Refresh terms list and select the newly created version
      await fetchTerms()
      handleSelectVersion(newTerms.version)
    } catch (error) {
      setUploadError(getErrorMessage(error, 'تعذر رفع الملف، يرجى المحاولة مرة أخرى.'))
    } finally {
      uploadInProgress.current = false
      setUploading(false)
    }
  }

  const activeTerms = termsList.find((t) => t.isActive) ?? termsList[0]

  const handleSaveTextTerms = async () => {
    if (termsContent.trim().length < 20) {
      setUploadError('أدخلي نصاً لا يقل عن 20 حرفاً.')
      return
    }
    const confirmed = window.confirm('سيصبح هذا النص الإصدار النشط الجديد من شروط الاستخدام. هل تريدين المتابعة؟')
    if (!confirmed) return
    setSavingText(true)
    setUploadError('')
    setUploadSuccess('')
    try {
      const created = await createTextTerms(termsContent)
      setTermsContent('')
      setUploadSuccess(`تم إنشاء نسخة الشروط النصية v${created.version} وتفعيلها.`)
      await fetchTerms()
      void handleSelectVersion(created.version)
    } catch (error) {
      setUploadError(getErrorMessage(error, 'تعذر حفظ شروط الاستخدام.'))
    } finally {
      setSavingText(false)
    }
  }

  const filteredAcceptances = (acceptancesData ? readAcceptances(acceptancesData) : []).filter((acc) => {
    if (!userSearchQuery.trim()) return true
    const q = userSearchQuery.toLowerCase()
    return (
      acc.user.name.toLowerCase().includes(q) ||
      acc.user.email.toLowerCase().includes(q) ||
      (acc.user.phone && acc.user.phone.toLowerCase().includes(q)) ||
      acc.user.role.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-3">
            <ShieldCheck className="size-8 text-primary" />
            إدارة الشروط والأحكام
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            رفع نسخ الشروط والأحكام الجديدة، استعراض جميع النسخ السابقة، واستعراض من وافق عليها من المستخدمين.
          </p>
        </div>

        <button
          onClick={fetchTerms}
          disabled={loadingTerms}
          className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground transition-all hover:bg-muted disabled:opacity-50 self-start sm:self-auto shadow-sm"
        >
          <RefreshCw className={`size-4 ${loadingTerms ? 'animate-spin text-primary' : ''}`} />
          تحديث البيانات
        </button>
      </div>

      {/* Section 1: Upload Section & Current Version Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Current Active Version Card */}
        <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 end-0 size-32 bg-primary/5 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">
                <CheckCircle2 className="size-3.5" />
                النسخة النشطة حالياً
              </span>
              {activeTerms && (
                <span className="text-xs text-muted-foreground">
                  تاريخ التحديث: {new Date(activeTerms.updatedAt || activeTerms.createdAt).toLocaleDateString('ar-SA')}
                </span>
              )}
            </div>

            {loadingTerms ? (
              <div className="py-10 text-center text-xs text-muted-foreground">
                جاري تحميل النسخة الحالية...
              </div>
            ) : activeTerms ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                    <FileCheck className="size-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      الإصدار v{activeTerms.version}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      تاريخ الإنشاء: {new Date(activeTerms.createdAt).toLocaleString('ar-SA')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {activeTerms.pdfUrl && (
                    <a
                      href={activeTerms.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
                    >
                      <ExternalLink className="size-4" />
                      فتح PDF في نافذة جديدة
                    </a>
                  )}

                  <button
                    onClick={() => handleSelectVersion(activeTerms.version)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground transition-all hover:bg-muted"
                  >
                    <UserCheck className="size-4 text-success" />
                    عرض موافقات المستخدمين
                  </button>
                </div>
                {activeTerms.content && <div className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-muted/50 p-4 text-sm leading-7">{activeTerms.content}</div>}
              </div>
            ) : (
              <div className="py-10 text-center text-xs text-muted-foreground">
                لا تتوفر شروط وأحكام نشطة حالياً.
              </div>
            )}
          </div>
        </div>

        {/* Upload Form Card (POST /terms) */}
        <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Upload className="size-5 text-primary" />
            <h2 className="font-serif text-lg font-bold text-foreground">
              رفع نسخة شروط جديدة
            </h2>
          </div>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="terms-pdf-input"
                className="group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border p-6 text-center transition-colors hover:border-primary/50 hover:bg-muted/30 cursor-pointer"
              >
                <Upload className="size-8 text-muted-foreground group-hover:text-primary transition-colors mb-2" />
                <p className="text-xs font-bold text-foreground">
                  {selectedFile ? selectedFile.name : 'اضغط لاختيار ملف PDF أو اسحبه هنا'}
                </p>
                <p className="mt-1 text-2xs text-muted-foreground">
                  الصيغ المسموح بها: PDF فقط (حجم أقصى 10MB)
                </p>
                <input
                  ref={fileInputRef}
                  id="terms-pdf-input"
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            {uploadError && (
              <div className="flex items-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {uploadSuccess && (
              <div className="flex items-center gap-2 rounded-2xl border border-success/20 bg-success/10 p-3 text-xs text-success">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{uploadSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || validatingFile || !selectedFile}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <RefreshCw className="size-4 animate-spin" />
                  <span>جاري رفع ملف PDF والإنشاء...</span>
                </>
              ) : (
                <>
                  <Upload className="size-4" />
                  <span>إنشاء نسخة شروط جديدة (v{(activeTerms?.version ?? 0) + 1})</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><FileText className="size-5 text-primary" /><h2 className="font-serif text-lg font-bold">إضافة شروط الاستخدام كنص</h2></div>
        <p className="mb-4 text-xs text-muted-foreground">حفظ النص ينشئ إصداراً جديداً ويفعّله، مع الاحتفاظ بالإصدارات السابقة وسجل موافقاتها.</p>
        <textarea value={termsContent} onChange={(event) => setTermsContent(event.target.value)} maxLength={100000} rows={8} placeholder="اكتبي شروط الاستخدام هنا…" className="w-full resize-y rounded-2xl border border-border bg-background p-4 text-sm leading-7 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <span className="text-xs text-muted-foreground">{termsContent.length} / 100000 حرف</span>
          <button type="button" disabled={savingText || termsContent.trim().length < 20} onClick={() => void handleSaveTextTerms()} className="rounded-2xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">{savingText ? 'جارٍ الحفظ…' : `حفظ وتفعيل الإصدار التالي (v${(activeTerms?.version ?? 0) + 1})`}</button>
        </div>
      </section>

      {/* Section 2: Terms Versions List (Full Width) */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
            <Clock className="size-5 text-primary" />
            سجل جميع النسخ
          </h2>
          <span className="text-xs font-semibold text-muted-foreground">
            إجمالي النسخ: {termsList.length}
          </span>
        </div>

        {loadingTerms ? (
          <div className="py-10 text-center text-xs text-muted-foreground">
            جاري تحميل سجل النسخ...
          </div>
        ) : termsError ? (
          <div className="flex flex-col items-center gap-3 p-4 rounded-2xl border border-destructive/20 bg-destructive/5 text-xs text-destructive">
            <p>{termsError}</p>
            <button
              type="button"
              onClick={() => fetchTerms()}
              className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : termsList.length === 0 ? (
          <div className="py-10 text-center text-xs text-muted-foreground">
            لا توجد نسخ مسجلة حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {termsList.map((t) => {
              const isSelected = selectedVersion === t.version
              return (
                <div
                  key={t.id}
                  onClick={() => handleSelectVersion(t.version)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'border-primary bg-primary/10 shadow-sm ring-2 ring-primary/20'
                      : 'border-border bg-card hover:border-primary/40 hover:bg-muted/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        الإصدار v{t.version}
                      </span>
                      {t.isActive ? (
                        <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-2xs font-bold text-success">
                          نشط
                        </span>
                      ) : (
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-2xs font-semibold text-muted-foreground">
                          أرشيف
                        </span>
                      )}
                    </div>

                    {t.pdfUrl && (
                      <a
                        href={t.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded-xl hover:bg-card text-muted-foreground hover:text-primary transition-colors"
                        title="فتح PDF"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    )}
                  </div>

                  <div className="text-2xs text-muted-foreground space-y-1 pt-1 border-t border-border">
                    <p>تاريخ الإضافة: {new Date(t.createdAt).toLocaleDateString('ar-SA')}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Section 3: Acceptances for Selected Version (Full Width, Under Section 2) */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-foreground flex items-center gap-2">
              <Users className="size-5 text-primary" />
              الموافقون على الإصدار {selectedVersion !== null ? `v${selectedVersion}` : ''}
            </h2>
            {acceptancesData && (
              <p className="mt-1 text-xs text-muted-foreground">
                إجمالي من وافقوا على هذه النسخة: {acceptancesData.meta.total} مستخدم
              </p>
            )}
          </div>

          {selectedVersion !== null && (
            <div className="relative w-full sm:w-72">
              <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="بحث باسم أو بريد أو جوال..."
                value={userSearchQuery}
                onChange={(e) => {
                  setUserSearchQuery(e.target.value)
                  if (acceptancesPage !== 1 && selectedVersion !== null) void handleSelectVersion(selectedVersion, 1)
                }}
                className="w-full rounded-2xl border border-border bg-card py-2 ps-9 pe-3 text-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
          )}
        </div>

        {selectedVersion === null ? (
          <div className="py-16 text-center text-xs text-muted-foreground">
            يرجى اختيار نسخة من القائمة أعلاه لعرض المستخدمين الموافقين عليها.
          </div>
        ) : loadingAcceptances ? (
          <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
            <RefreshCw className="size-6 animate-spin text-primary" />
            <span>جاري تحميل قائمة الموافقين...</span>
          </div>
        ) : acceptancesError ? (
          <div className="p-4 rounded-2xl border border-destructive/20 bg-destructive/5 text-xs text-destructive">
            {acceptancesError}
          </div>
        ) : !acceptancesData || acceptancesData.acceptances.length === 0 ? (
          <div className="py-16 text-center text-xs text-muted-foreground">
            لا يملك هذا الإصدار أية موافقات مسجلة حتى الآن.
          </div>
        ) : filteredAcceptances.length === 0 ? (
          <div className="py-16 text-center text-xs text-muted-foreground">
            لا تتوفر نتائج مطابقة لـ "{userSearchQuery}".
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold">
                  <th className="py-3 px-3 text-start">المستخدم</th>
                  <th className="py-3 px-3 text-start">البريد والهاتف</th>
                  <th className="py-3 px-3 text-start">الدور والحالة</th>
                  <th className="py-3 px-3 text-start">تاريخ الموافقة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAcceptances.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-foreground">
                      {item.user.name}
                    </td>
                    <td className="py-3.5 px-3 text-muted-foreground dir-ltr text-start">
                      <div>{item.user.email}</div>
                      {item.user.phone && (
                        <div className="text-2xs text-muted-foreground">{item.user.phone}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap gap-1">
                        <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-2xs font-bold text-primary">
                          {item.user.role}
                        </span>
                        {item.user.providerStatus && (
                          <span className="rounded-lg bg-secondary px-2.5 py-1 text-2xs font-semibold text-foreground">
                            {item.user.providerStatus}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-muted-foreground whitespace-nowrap">
                      {new Date(item.acceptedAt).toLocaleString('ar-SA')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loadingAcceptances && !acceptancesError && acceptanceMeta && <PaginationControls meta={acceptanceMeta} onPageChange={(nextPage) => selectedVersion !== null && void handleSelectVersion(selectedVersion, nextPage)} />}
      </div>
    </div>
  )
}
