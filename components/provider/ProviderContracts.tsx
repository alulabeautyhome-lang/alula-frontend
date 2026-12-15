'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  FileText,
  FileCheck,
  ExternalLink,
  PenTool,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  ShieldCheck,
  X,
  Download,
} from 'lucide-react'
import {
  getMyPendingContracts,
  getMySignedContracts,
  signContract,
  requestContract,
} from '@/lib/api/services/contracts/contracts-service'
import type {
  ContractRecipient,
  ContractSignature,
} from '@/lib/api/services/contracts/contracts.type'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { formatBookingDate, getArabicErrorMessage as getErrorMessage, getFileUrl } from '@/lib/utils'
import { useProviderStore } from '@/lib/providers/provider-context'
import { PaginationControls } from '@/components/ui/pagination-controls'
import type { PaginationMeta } from '@/lib/api/pagination'
import { readPaginatedData } from '@/lib/api/pagination'
import { useAuth } from '@/lib/context/auth-context'

export function ProviderContracts() {
  const { user } = useAuth()
  const isSuspended = user?.providerStatus?.toUpperCase() === 'SUSPENDED'
  const [activeTab, setActiveTab] = useState<'pending' | 'signed'>('pending')
  
  const [pendingContracts, setPendingContracts] = useState<ContractRecipient[]>([])
  const [signedContracts, setSignedContracts] = useState<ContractSignature[]>([])
  
  const [loadingPending, setLoadingPending] = useState(true)
  const [loadingSigned, setLoadingSigned] = useState(true)
  const [errorPending, setErrorPending] = useState<string | null>(null)
  const [errorSigned, setErrorSigned] = useState<string | null>(null)
  const [pendingPage, setPendingPage] = useState(1)
  const [signedPage, setSignedPage] = useState(1)
  const [pendingMeta, setPendingMeta] = useState<PaginationMeta | null>(null)
  const [signedMeta, setSignedMeta] = useState<PaginationMeta | null>(null)
  const pendingRequestId = useRef(0)
  const signedRequestId = useRef(0)

  // Sign Modal state
  const [selectedRecipient, setSelectedRecipient] = useState<ContractRecipient | null>(null)
  const [fullName, setFullName] = useState('')
  const [identityNumber, setIdentityNumber] = useState('')
  const [acceptance, setAcceptance] = useState(false)
  const [isSigning, setIsSigning] = useState(false)
  const [signError, setSignError] = useState<string | null>(null)
  const [isRequestingContract, setIsRequestingContract] = useState(false)
  const [contractRequestMessage, setContractRequestMessage] = useState<{ text: string; success: boolean } | null>(null)

  const { showToast } = useProviderStore()

  const loadPending = async (page = pendingPage) => {
    const requestId = ++pendingRequestId.current
    setLoadingPending(true)
    setErrorPending(null)
    try {
      const data = await getMyPendingContracts({ page })
      if (requestId !== pendingRequestId.current) return
      setPendingContracts(readPaginatedData(data))
      setPendingMeta(data.meta)
    } catch (err) {
      if (requestId !== pendingRequestId.current) return
      setErrorPending(getErrorMessage(err, 'تعذر تحميل العقود المطلوبة للتوقيع'))
    } finally {
      if (requestId === pendingRequestId.current) setLoadingPending(false)
    }
  }

  const loadSigned = async (page = signedPage) => {
    const requestId = ++signedRequestId.current
    setLoadingSigned(true)
    setErrorSigned(null)
    try {
      const data = await getMySignedContracts({ page })
      if (requestId !== signedRequestId.current) return
      setSignedContracts(readPaginatedData(data))
      setSignedMeta(data.meta)
    } catch (err) {
      if (requestId !== signedRequestId.current) return
      setErrorSigned(getErrorMessage(err, 'تعذر تحميل العقود الموقعة'))
    } finally {
      if (requestId === signedRequestId.current) setLoadingSigned(false)
    }
  }

  useEffect(() => { void loadPending(pendingPage) }, [pendingPage])
  useEffect(() => { void loadSigned(signedPage) }, [signedPage])

  const handleOpenSignModal = (recipient: ContractRecipient) => {
    setSelectedRecipient(recipient)
    setFullName('')
    setIdentityNumber('')
    setAcceptance(false)
    setSignError(null)
  }

  const handleRequestContract = async () => {
    setIsRequestingContract(true)
    setContractRequestMessage(null)
    try {
      await requestContract()
      setContractRequestMessage({ text: 'تم إرسال طلبك إلى الإدارة بنجاح. ستظهر العقود هنا عند إرسالها.', success: true })
      showToast('تم إرسال طلب العقد بنجاح')
    } catch (error) {
      setContractRequestMessage({ text: getErrorMessage(error, 'تعذر إرسال طلب العقد. يرجى المحاولة لاحقًا.'), success: false })
      showToast(getErrorMessage(error, 'تعذر إرسال طلب العقد'))
    } finally {
      setIsRequestingContract(false)
    }
  }

  const handleCloseSignModal = () => {
    if (isSigning) return
    setSelectedRecipient(null)
    setSignError(null)
  }

  const handleSignSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedRecipient) return
    if (isSuspended) {
      setSignError('حسابك موقوف إدارياً؛ لا يمكنك قبول تكليف عقد. تواصلي مع الإدارة لمعرفة التفاصيل.')
      return
    }

    if (!fullName.trim()) {
      setSignError('يرجى كتابة الاسم الثلاثي للتوقيع')
      return
    }

    if (!identityNumber.trim()) {
      setSignError('يرجى إدخال رقم الهوية الوطنية أو الإقامة')
      return
    }

    if (!acceptance) {
      setSignError('يجب الموافقة والإقرار على جميع شروط العقد قبل التوقيع')
      return
    }

    setIsSigning(true)
    setSignError(null)

    try {
      await signContract(selectedRecipient.contractId, {
        fullName: fullName.trim(),
        identityNumber: identityNumber.trim(),
        acceptance: true,
      })

      showToast('تم توقيع العقد بنجاح وأرشيفه بالمنظومة')
      handleCloseSignModal()
      loadPending()
      loadSigned()
      setActiveTab('signed')
    } catch (err) {
      setSignError(getErrorMessage(err, 'حدث خطأ أثناء التوقيع على العقد'))
    } finally {
      setIsSigning(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
          العقود والاتفاقيات
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          استعراض العقود والاتفاقيات الرسمية وتوقيع المستندات المطلوبة بكل سهولة
        </p>
        {isSuspended && (
          <div role="status" className="mt-4 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
            حسابك موقوف إدارياً. لن تتمكني من توقيع أو قبول تكليفات العقود أثناء الإيقاف.
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-all ${
            activeTab === 'pending'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Clock className="size-4" />
          <span>عقود بانتظار التوقيع</span>
          {pendingContracts.length > 0 && (
            <span className="rounded-full bg-warning/10 text-warning px-2 py-0.5 text-xs font-bold">
              {pendingContracts.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('signed')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-all ${
            activeTab === 'signed'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <FileCheck className="size-4" />
          <span>العقود الموقّعة</span>
          {signedContracts.length > 0 && (
            <span className="rounded-full bg-success/10 text-success px-2 py-0.5 text-xs font-bold">
              {signedContracts.length}
            </span>
          )}
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'pending' && (
        <div>
          {loadingPending ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="mt-3 text-sm font-medium text-muted-foreground">
                جاري تحميل العقود المطلوبة للتوقيع...
              </p>
            </div>
          ) : errorPending ? (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardContent className="flex flex-col items-center py-8 text-center">
                <AlertCircle className="size-10 text-destructive mb-2" />
                <p className="font-semibold text-destructive">{errorPending}</p>
                <Button onClick={() => void loadPending()} variant="outline" className="mt-4 border-destructive/30">
                  إعادة المحاولة
                </Button>
              </CardContent>
            </Card>
          ) : pendingContracts.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="rounded-full bg-primary/10 p-4 text-primary mb-3">
                  <ShieldCheck className="size-8" />
                </div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  لا توجد عقود جديدة بانتظار التوقيع
                </h3>
                <p className="mt-1 text-sm text-muted-foreground max-w-md">
                  لقد قمت بتوقيع جميع العقود والاتفاقيات الموجهة إليك حتى الآن.
                </p>
                {!isSuspended && (
                  <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                    <p className="text-sm font-medium text-foreground">لا يوجد عقد مرسل حاليًا. يمكنك طلب إرسال عقد من الإدارة.</p>
                    {contractRequestMessage && <p role={contractRequestMessage.success ? 'status' : 'alert'} className={`mt-2 text-sm ${contractRequestMessage.success ? 'text-success' : 'text-destructive'}`}>{contractRequestMessage.text}</p>}
                    {!contractRequestMessage?.success && <Button className="mt-3 gap-2" onClick={() => void handleRequestContract()} disabled={isRequestingContract}>
                      {isRequestingContract ? <><Loader2 className="size-4 animate-spin" />جارٍ إرسال الطلب...</> : <><FileText className="size-4" />طلب إرسال عقد</>}
                    </Button>}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {pendingContracts.map((recipient) => (
                <Card key={recipient.id} className="relative overflow-hidden border-border transition-shadow hover:shadow-md">
                  <div className="absolute top-0 start-0 h-full w-1.5 bg-warning" />
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="font-serif text-lg font-bold text-foreground">
                          {recipient.contract?.title || 'عقد خدمة'}
                        </CardTitle>
                        <p className="mt-1 text-xs text-muted-foreground">
                          الإصدار: v{recipient.contract?.version || 1}
                        </p>
                      </div>
                      <span className="rounded-full bg-warning/10 text-warning px-2.5 py-1 text-xs font-semibold">
                        بانتظار التوقيع
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5 text-xs text-muted-foreground">
                      <div className="flex items-center justify-between">
                        <span>تاريخ البدء:</span>
                        <span className="font-medium text-foreground">
                          {formatBookingDate(recipient.contract?.startDate)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>تاريخ الإرسال:</span>
                        <span className="font-medium text-foreground">
                          {formatBookingDate(recipient.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                      {recipient.contract?.pdfUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 gap-2"
                          onClick={() => window.open(getFileUrl(recipient.contract.pdfUrl), '_blank')}
                        >
                          <ExternalLink className="size-4" />
                          <span>معاينة العقد (PDF)</span>
                        </Button>
                      )}
                      <Button
                        size="sm"
                        className="flex-1 gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                        onClick={() => handleOpenSignModal(recipient)}
                        disabled={isSuspended}
                      >
                        <PenTool className="size-4" />
                        <span>توقيع العقد</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          {!loadingPending && !errorPending && <PaginationControls meta={pendingMeta} onPageChange={setPendingPage} />}
        </div>
      )}

      {activeTab === 'signed' && (
        <div>
          {loadingSigned ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="mt-3 text-sm font-medium text-muted-foreground">
                جاري تحميل العقود الموقّعة...
              </p>
            </div>
          ) : errorSigned ? (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardContent className="flex flex-col items-center py-8 text-center">
                <AlertCircle className="size-10 text-destructive mb-2" />
                <p className="font-semibold text-destructive">{errorSigned}</p>
                <Button onClick={() => void loadSigned()} variant="outline" className="mt-4 border-destructive/30">
                  إعادة المحاولة
                </Button>
              </CardContent>
            </Card>
          ) : signedContracts.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="rounded-full bg-muted p-4 text-muted-foreground mb-3">
                  <FileText className="size-8" />
                </div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  لا توجد عقود موقّعة حالياً
                </h3>
                <p className="mt-1 text-sm text-muted-foreground max-w-md">
                  عندما تقوم بتوقيع العقود المطلوبة ستظهر جميع العقود المكتملة هنا.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {signedContracts.map((sig) => {
                const pdfTargetUrl = getFileUrl(sig.signedPdfUrl || sig.contract?.pdfUrl)
                return (
                  <Card key={sig.id} className="relative overflow-hidden border-border transition-shadow hover:shadow-md">
                    <div className="absolute top-0 start-0 h-full w-1.5 bg-success" />
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="font-serif text-lg font-bold text-foreground">
                            {sig.contract?.title || 'عقد موقّع'}
                          </CardTitle>
                          <p className="mt-1 text-xs text-muted-foreground">
                            الإصدار: v{sig.contract?.version || 1}
                          </p>
                        </div>
                        <span className="flex items-center gap-1 rounded-full bg-success/10 text-success px-2.5 py-1 text-xs font-semibold">
                          <CheckCircle2 className="size-3.5" />
                          <span>موقّع ومكتمل</span>
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-1.5 text-xs text-muted-foreground bg-muted/40 p-3 rounded-xl border border-border">
                        <div className="flex items-center justify-between">
                          <span>اسم الموقّع:</span>
                          <span className="font-bold text-foreground">{sig.fullName}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>رقم الهوية / الإقامة:</span>
                          <span className="font-mono font-semibold text-foreground">{sig.identityNumber}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>تاريخ التوقيع:</span>
                          <span className="font-medium text-foreground">
                            {formatBookingDate(sig.acceptedAt || sig.createdAt)}
                          </span>
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-2 border-success/30 hover:bg-success/5 text-success"
                        onClick={() => window.open(pdfTargetUrl, '_blank')}
                      >
                        <Download className="size-4" />
                        <span>فتح / تحميل العقد الموقّع</span>
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
          {!loadingSigned && !errorSigned && <PaginationControls meta={signedMeta} onPageChange={setSignedPage} />}
        </div>
      )}

      {/* Signature Modal */}
      {selectedRecipient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-card rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-primary/10 p-2 text-primary">
                  <PenTool className="size-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground">
                    توقيع العقد
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedRecipient.contract?.title}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseSignModal}
                disabled={isSigning}
                className="rounded-full p-2 text-muted-foreground hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSignSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="rounded-xl bg-warning/5 border border-warning/30 p-3.5 text-xs text-warning flex items-start gap-2.5">
                <AlertCircle className="size-5 shrink-0 mt-0.5 text-warning" />
                <span>
                  يرجى التأكد من كتابة اسمك الكامل ورقم هويتك بدقة. يُعتبر هذا التوقيع ملزماً قانونياً وإلكترونياً طبقاً لأنظمة المملكة العربية السعودية.
                </span>
              </div>

              {selectedRecipient.contract?.pdfUrl && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border">
                  <span className="text-xs font-semibold text-foreground">قراءة مستند العقد الأصلي:</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-xs text-primary hover:text-primary"
                    onClick={() => window.open(getFileUrl(selectedRecipient.contract.pdfUrl), '_blank')}
                  >
                    <ExternalLink className="size-3.5" />
                    <span>فتح ملف PDF</span>
                  </Button>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">
                  الاسم الثلاثي أو الكامل للتوقيع <span className="text-destructive">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="أدخل اسمك الثلاثي كما هو في الهوية"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={isSigning}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">
                  رقم الهوية الوطنية / الإقامة <span className="text-destructive">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="أدخل رقم الهوية أو الإقامة"
                  value={identityNumber}
                  onChange={(e) => setIdentityNumber(e.target.value)}
                  disabled={isSigning}
                  required
                />
              </div>

              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptance}
                    onChange={(e) => setAcceptance(e.target.checked)}
                    disabled={isSigning}
                    className="mt-1 size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-xs text-foreground leading-relaxed">
                    أقرّ وأتعهد بأني قرأتُ كافة بنود هذا العقد وشروطه وأوافق عليها موافقة تامة وبصلاحية قانونية كاملة. <span className="text-destructive">*</span>
                  </span>
                </label>
              </div>

              {signError && (
                <div className="rounded-xl bg-destructive/5 p-3 text-xs text-destructive border border-destructive/30">
                  {signError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseSignModal}
                  disabled={isSigning}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={isSigning || !fullName || !identityNumber || !acceptance || isSuspended}
                  className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 min-w-[120px]"
                >
                  {isSigning ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>جاري التوقيع...</span>
                    </>
                  ) : (
                    <>
                      <PenTool className="size-4" />
                      <span>تأكيد التوقيع</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
