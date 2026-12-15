'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  FileText,
  FilePlus,
  Send,
  Users,
  ExternalLink,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  X,
  Search,
  Check,
  Calendar,
  Shield,
  Eye,
} from 'lucide-react'
import {
  getContracts,
  createContract,
  sendContract,
  getContractRecipients,
  getContractSignedByUser,
} from '@/lib/api/services/contracts/contracts-service'
import type {
  Contract,
  ContractRecipient,
  ContractSignature,
} from '@/lib/api/services/contracts/contracts.type'
import { getAllProvidersForAdmin } from '@/lib/api/services/admin-providers/admin-providers.service'
import type { AdminProvider } from '@/lib/api/services/admin-providers/admin-providers.type'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { formatBookingDate, getArabicErrorMessage as getErrorMessage, getFileUrl } from '@/lib/utils'
import { PaginationControls } from '@/components/ui/pagination-controls'
import type { PaginationMeta } from '@/lib/api/pagination'
import { readItems, readPaginatedData } from '@/lib/api/pagination'
import { isValidContractDate, formatInclusiveContractEndDate } from '@/lib/api/services/contracts/contract-dates'

export function AdminContractsManagement() {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loadingContracts, setLoadingContracts] = useState(true)
  const [contractsError, setContractsError] = useState<string | null>(null)
  const [contractsMeta, setContractsMeta] = useState<PaginationMeta | null>(null)
  const [contractsPage, setContractsPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')

  // Create Contract Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [createTitle, setCreateTitle] = useState('')
  const [createStartDate, setCreateStartDate] = useState('')
  const [createEndDate, setCreateEndDate] = useState('')
  const [createFile, setCreateFile] = useState<File | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  // Send Contract Modal
  const [selectedContractForSend, setSelectedContractForSend] = useState<Contract | null>(null)
  const [providers, setProviders] = useState<AdminProvider[]>([])
  const [providersMeta, setProvidersMeta] = useState<PaginationMeta | null>(null)
  const [providersPage, setProvidersPage] = useState(1)
  const [loadingProviders, setLoadingProviders] = useState(false)
  const [selectedProviderId, setSelectedProviderId] = useState('')
  const [targetProvider, setTargetProvider] = useState<{ id: string; name: string } | null>(null)
  const [providerSearch, setProviderSearch] = useState('')
  const [providerSort, setProviderSort] = useState<'name' | 'oldest' | 'newest'>('name')
  const [isSending, setIsSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  // Recipients Modal
  const [selectedContractForRecipients, setSelectedContractForRecipients] = useState<Contract | null>(null)
  const [recipients, setRecipients] = useState<ContractRecipient[]>([])
  const [recipientsMeta, setRecipientsMeta] = useState<PaginationMeta | null>(null)
  const [recipientsPage, setRecipientsPage] = useState(1)
  const [loadingRecipients, setLoadingRecipients] = useState(false)
  const providerRequestId = useRef(0)
  const recipientsRequestId = useRef(0)
  
  // View Specific Signature Modal
  const [selectedRecipientSignature, setSelectedRecipientSignature] = useState<{
    recipient: ContractRecipient
    signature: ContractSignature | null
    loading: boolean
    error: string | null
  } | null>(null)

  const fetchContractsList = async (page = contractsPage) => {
    setLoadingContracts(true)
    setContractsError(null)
    try {
      const response = await getContracts({ page })
      if (!Array.isArray(response.items) || !response.meta) {
        throw new Error('استجابة قائمة العقود غير متوافقة مع التنسيق المتوقع')
      }
      setContracts(readItems(response))
      setContractsMeta(response.meta)
    } catch (err) {
      const msg = getErrorMessage(err, 'تعذر تحميل قائمة العقود')
      toast.error(msg)
      setContractsError(msg)
    } finally {
      setLoadingContracts(false)
    }
  }

  useEffect(() => {
    void fetchContractsList(contractsPage)
  }, [contractsPage])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const providerId = params.get('providerId')
    if (providerId) {
      setTargetProvider({ id: providerId, name: params.get('providerName') || 'الخبيرة المحددة' })
      setSelectedProviderId(providerId)
    }
  }, [])

  // 1. Create Contract Handler
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!createTitle.trim()) {
      toast.error('يرجى إدخال عنوان العقد')
      return
    }
    if (!createStartDate) {
      toast.error('يرجى اختيار تاريخ بدء العقد')
      return
    }
    if (!isValidContractDate(createStartDate)) {
      toast.error('تاريخ بداية العقد غير صالح')
      return
    }
    if (!createEndDate) {
      toast.error('يرجى اختيار تاريخ نهاية العقد')
      return
    }
    if (!isValidContractDate(createEndDate)) {
      toast.error('تاريخ نهاية العقد غير صالح')
      return
    }
    if (createEndDate < createStartDate) {
      toast.error('تاريخ نهاية العقد يجب ألا يسبق تاريخ البداية')
      return
    }
    if (!createFile) {
      toast.error('يرجى اختيار ملف العقد بصيغة PDF')
      return
    }

    setIsCreating(true)
    try {
      await createContract({
        title: createTitle.trim(),
        startDate: createStartDate,
        endDate: createEndDate,
        file: createFile,
      })
      toast.success('تم إنشاء العقد ورفع الملف بنجاح')
      setIsCreateModalOpen(false)
      setCreateTitle('')
      setCreateStartDate('')
      setCreateEndDate('')
      setCreateFile(null)
      void fetchContractsList(contractsPage)
    } catch (err) {
      toast.error(getErrorMessage(err, 'فشل إنشاء العقد'))
    } finally {
      setIsCreating(false)
    }
  }

  // 2. Open Send Modal
  const handleOpenSendModal = async (contract: Contract) => {
    const requestId = ++providerRequestId.current
    setSelectedContractForSend(contract)
    setSelectedProviderId(targetProvider?.id ?? '')
    setIsSending(false)
    setSendError(null)
    setLoadingProviders(true)

    try {
      setProvidersPage(1)
      const result = await getAllProvidersForAdmin({ page: 1, limit: 20 })
      if (requestId !== providerRequestId.current) return
      setProviders(readPaginatedData(result))
      setProvidersMeta(result.meta)
    } catch (err) {
      if (requestId !== providerRequestId.current) return
      toast.error(getErrorMessage(err, 'تعذر تحميل قائمة الخبيرات'))
    } finally {
      if (requestId === providerRequestId.current) setLoadingProviders(false)
    }
  }

  const loadProvidersPage = async (page: number) => {
    const requestId = ++providerRequestId.current
    setProvidersPage(page)
    setLoadingProviders(true)
    try {
      const result = await getAllProvidersForAdmin({ page, limit: 20 })
      if (requestId !== providerRequestId.current) return
      setProviders(readPaginatedData(result))
      setProvidersMeta(result.meta)
    } catch (err) { if (requestId === providerRequestId.current) toast.error(getErrorMessage(err, 'تعذر تحميل قائمة الخبيرات')) }
    finally { if (requestId === providerRequestId.current) setLoadingProviders(false) }
  }

  const handleSendSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedContractForSend || !selectedProviderId) {
      toast.error('يرجى اختيار الخبيرة المراد إرسال العقد لها')
      return
    }

    setIsSending(true)
    setSendError(null)
    try {
      await sendContract(selectedContractForSend.id, {
        providerId: selectedProviderId,
      })
      toast.success('تم إرسال العقد للخبيرة بنجاح')
      setSelectedContractForSend(null)
    } catch (err) {
      const errorMsg = getErrorMessage(err, 'تم إرسال هذا العقد لهذه الخبيرة مسبقًا')
      setSendError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setIsSending(false)
    }
  }

  // 3. Open Recipients Modal
  const handleOpenRecipientsModal = async (contract: Contract, page = 1) => {
    const requestId = ++recipientsRequestId.current
    setSelectedContractForRecipients(contract)
    setRecipientsPage(page)
    setLoadingRecipients(true)
    setRecipients([])

    try {
      const data = await getContractRecipients(contract.id, { page })
      if (requestId !== recipientsRequestId.current) return
      setRecipients(readPaginatedData(data))
      setRecipientsMeta(data.meta)
    } catch (err) {
      if (requestId !== recipientsRequestId.current) return
      toast.error(getErrorMessage(err, 'تعذر تحميل قائمة المستلمين'))
    } finally {
      if (requestId === recipientsRequestId.current) setLoadingRecipients(false)
    }
  }

  // 4. Open Signature Details for a specific recipient
  const handleViewUserSignature = async (recipient: ContractRecipient) => {
    if (!selectedContractForRecipients) return

    setSelectedRecipientSignature({
      recipient,
      signature: null,
      loading: true,
      error: null,
    })

    try {
      const sig = await getContractSignedByUser(
        selectedContractForRecipients.id,
        recipient.userId
      )
      setSelectedRecipientSignature({
        recipient,
        signature: sig,
        loading: false,
        error: null,
      })
    } catch (err) {
      setSelectedRecipientSignature({
        recipient,
        signature: null,
        loading: false,
        error: getErrorMessage(err, 'لم تقم الخبيرة بتوقيع العقد حتى الآن'),
      })
    }
  }

  const filteredContracts = contracts.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const visibleProviders = [...providers]
    .filter((provider) => `${provider.name} ${provider.email}`.toLocaleLowerCase('ar').includes(providerSearch.toLocaleLowerCase('ar')))
    .sort((a, b) => providerSort === 'name'
      ? a.name.localeCompare(b.name, 'ar')
      : providerSort === 'oldest'
        ? a.createdAt.localeCompare(b.createdAt)
        : b.createdAt.localeCompare(a.createdAt))

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
            إدارة العقود والاتفاقيات
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            إنشاء العقود، رفها بصيغة PDF، وإرسالها ومتابعة توقيعات الخبيرات
          </p>
        </div>
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <FilePlus className="size-4" />
          <span>إنشاء عقد جديد</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="البحث بالاسم أو عنوان العقد..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ps-9"
          />
        </div>
      </div>

      {/* Contracts Content */}
      {loadingContracts ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            جاري تحميل العقود...
          </p>
        </div>
      ) : contractsError ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <AlertCircle className="size-8 text-destructive" />
          <p className="text-sm text-destructive">{contractsError}</p>
          <button
            type="button"
            onClick={() => void fetchContractsList()}
            className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : contracts.length === 0 && (contractsMeta?.total ?? 0) === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="size-12 text-muted-foreground/60 mb-3" />
            <h3 className="font-serif text-lg font-bold text-foreground">
              لا توجد عقود مسجلة
            </h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              لم يتم إنشاء أي عقود بعد. قم بنقر زر "إنشاء عقد جديد" للبدء.
            </p>
          </CardContent>
        </Card>
      ) : filteredContracts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Search className="mb-3 size-10 text-muted-foreground/60" />
            <h3 className="font-serif text-lg font-bold text-foreground">لا توجد نتائج مطابقة</h3>
            <p className="mt-1 text-sm text-muted-foreground">جرّبي تعديل عبارة البحث.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredContracts.map((contract) => (
            <Card key={contract.id} className="flex flex-col justify-between border-border transition-all hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <CardTitle className="font-serif text-lg font-bold text-foreground leading-snug">
                      {contract.title}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      إصدار العقد: v{contract.version}
                    </p>
                  </div>
                  <Badge variant={contract.isActive ? 'default' : 'secondary'} className="shrink-0">
                    {contract.isActive ? 'نشط' : 'غير نشط'}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2 text-xs text-muted-foreground bg-muted/40 p-3 rounded-xl border border-border">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3.5 text-primary" />
                      تاريخ البدء:
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatBookingDate(contract.startDate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3.5 text-primary" />
                      تاريخ الانتهاء (شامل):
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatBookingDate(formatInclusiveContractEndDate(contract.endDate))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Clock className="size-3.5 text-primary" />
                      تاريخ الإنشاء:
                    </span>
                    <span className="font-medium text-foreground">
                      {formatBookingDate(contract.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="grid grid-cols-2 gap-2">
                    {contract.pdfUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-xs"
                        onClick={() => window.open(getFileUrl(contract.pdfUrl), '_blank')}
                      >
                        <ExternalLink className="size-3.5" />
                        <span>PDF الأصلي</span>
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-xs text-primary border-primary/30 hover:bg-primary/5"
                      onClick={() => handleOpenSendModal(contract)}
                    >
                      <Send className="size-3.5" />
                      <span>إرسال لخبيرة</span>
                    </Button>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full gap-2 text-xs font-semibold"
                    onClick={() => handleOpenRecipientsModal(contract)}
                  >
                    <Users className="size-4" />
                    <span>المستلمون والتوقيعات</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loadingContracts && !contractsError && contracts.length > 0 && (
        <PaginationControls meta={contractsMeta} onPageChange={setContractsPage} />
      )}

      {/* 1. Modal Create Contract */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-card rounded-2xl border border-border shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div className="flex items-center gap-2">
                <FilePlus className="size-5 text-primary" />
                <h3 className="font-serif text-lg font-bold text-foreground">
                  إنشاء عقد جديد
                </h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                disabled={isCreating}
                className="rounded-full p-2 text-muted-foreground hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">
                  عنوان العقد <span className="text-destructive">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="مثال: عقد تقديم خدمات تجميل وتصفيف"
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  disabled={isCreating}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">
                  تاريخ سريان / بدء العقد <span className="text-destructive">*</span>
                </label>
                <Input
                  type="date"
                  value={createStartDate}
                  onChange={(e) => setCreateStartDate(e.target.value)}
                    max={createEndDate || undefined}
                  disabled={isCreating}
                  required
                />
              </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground">
                    تاريخ نهاية العقد (شامل) <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="date"
                    value={createEndDate}
                    onChange={(e) => setCreateEndDate(e.target.value)}
                    min={createStartDate || undefined}
                    disabled={isCreating}
                    required
                  />
                  <p className="text-xs text-muted-foreground">يُرسل التاريخ كما اخترتِه بصيغة YYYY-MM-DD.</p>
                </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">
                  ملف العقد بصيغة (PDF) <span className="text-destructive">*</span>
                </label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setCreateFile(e.target.files?.[0] || null)}
                  disabled={isCreating}
                  className="w-full text-xs text-foreground file:me-3 file:rounded-xl file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/20 border border-input rounded-xl p-1"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateModalOpen(false)}
                  disabled={isCreating}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={isCreating}
                  className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>جاري رفع العقد...</span>
                    </>
                  ) : (
                    <>
                      <FilePlus className="size-4" />
                      <span>حفظ العقد</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Inline contract recipient picker */}
      {selectedContractForSend && (
      <Card className="border-primary/30" id="contract-send-panel">
          <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Send className="size-5 text-primary" />
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground">
                    إرسال العقد لخبيرة
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedContractForSend.title}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedContractForSend(null)}
                disabled={isSending}
                aria-label="إغلاق اختيار الخبيرة"
                className="rounded-full p-2 text-muted-foreground hover:bg-muted"
              >
                <X className="size-5" />
              </button>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
              {sendError && (
                <div className="flex items-center gap-2 p-3 text-xs font-medium text-destructive bg-destructive/5 border border-destructive/30 rounded-xl">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{sendError}</span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <Input aria-label="البحث عن خبيرة" placeholder="ابحثي بالاسم أو البريد الإلكتروني" value={providerSearch} onChange={(e) => setProviderSearch(e.target.value)} disabled={isSending} />
                <select aria-label="ترتيب الخبيرات" value={providerSort} onChange={(e) => setProviderSort(e.target.value as typeof providerSort)} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm">
                  <option value="name">ترتيب أبجدي</option>
                  <option value="oldest">الأقدم تسجيلًا</option>
                  <option value="newest">الأحدث تسجيلًا</option>
                </select>
              </div>
              {targetProvider && <p className="text-sm text-primary">إرسال موجه إلى: {targetProvider.name}</p>}
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[640px] text-start text-sm">
                  <thead className="bg-muted/50 text-xs text-muted-foreground"><tr><th className="p-3 text-start">اختيار</th><th className="p-3 text-start">الخبيرة</th><th className="p-3 text-start">البريد</th><th className="p-3 text-start">الحالة</th><th className="p-3 text-start">تاريخ التسجيل</th></tr></thead>
                  <tbody>
                {loadingProviders ? (
                  <tr><td colSpan={5} className="p-5 text-center text-muted-foreground"><Loader2 className="me-2 inline size-4 animate-spin" />جاري تحميل قائمة الخبيرات...</td></tr>
                ) : visibleProviders.length === 0 ? (
                  <tr><td colSpan={5} className="p-5 text-center text-muted-foreground">لا توجد خبيرات مطابقة للبحث في هذه الصفحة.</td></tr>
                ) : visibleProviders.map((provider) => (
                  <tr key={provider.id} onClick={() => { setSelectedProviderId(provider.id); setSendError(null) }} className={`cursor-pointer border-t border-border hover:bg-muted/40 ${selectedProviderId === provider.id ? 'bg-primary/5' : ''}`}>
                    <td className="p-3"><input type="radio" name="contractProvider" checked={selectedProviderId === provider.id} onChange={() => { setSelectedProviderId(provider.id); setSendError(null) }} aria-label={`اختيار ${provider.name}`} /></td>
                    <td className="p-3 font-medium">{provider.name}</td><td className="p-3">{provider.email}</td><td className="p-3">{provider.providerStatus}</td><td className="p-3">{formatBookingDate(provider.createdAt)}</td>
                  </tr>
                ))}
                  </tbody>
                </table>
              </div>
              <PaginationControls meta={providersMeta} onPageChange={loadProvidersPage} />
              <form onSubmit={handleSendSubmit} className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setSelectedContractForSend(null)} disabled={isSending}>إلغاء</Button>
                <Button type="submit" disabled={isSending || !selectedProviderId} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  {isSending ? <><Loader2 className="size-4 animate-spin" /><span>جاري إرسال العقد...</span></> : <><Send className="size-4" /><span>إرسال العقد</span></>}
                </Button>
              </form>
          </CardContent>
        </Card>
      )}

      {/* 3. Modal Recipients & Signatures */}
      {selectedContractForRecipients && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-2xl bg-card rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div className="flex items-center gap-2">
                <Users className="size-5 text-primary" />
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground">
                    مستلمو العقد والتوقيعات
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedContractForRecipients.title}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedContractForRecipients(null)}
                className="rounded-full p-2 text-muted-foreground hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-3">
              {loadingRecipients ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="size-8 animate-spin text-primary" />
                  <p className="mt-3 text-sm font-medium text-muted-foreground">
                    جاري تحميل قائمة مستلمي العقد...
                  </p>
                </div>
              ) : recipients.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <AlertCircle className="size-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium">لم يتم إرسال هذا العقد لأي خبيرة بعد.</p>
                </div>
              ) : (
                <div className="divide-y divide-border border rounded-xl overflow-hidden">
                  {recipients.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3 hover:bg-muted/30 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm text-foreground">{rec.user?.name || 'خبيرة'}</p>
                          {rec.user?.providerStatus && (
                            <Badge variant="outline" className="text-2xs py-0">
                              {rec.user.providerStatus}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{rec.user?.email}</p>
                        {rec.user?.phone && (
                          <p className="text-xs text-muted-foreground">{rec.user.phone}</p>
                        )}
                        <p className="text-2xs text-muted-foreground/80">
                          تاريخ الإرسال: {formatBookingDate(rec.createdAt)}
                        </p>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 text-xs text-primary border-primary/30 hover:bg-primary/5 self-start sm:self-center"
                        onClick={() => handleViewUserSignature(rec)}
                      >
                        <Eye className="size-3.5" />
                        <span>معاينة التوقيع</span>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              {!loadingRecipients && recipientsMeta && <PaginationControls meta={recipientsMeta} onPageChange={(page) => void handleOpenRecipientsModal(selectedContractForRecipients, page)} />}
            </div>
          </div>
        </div>
      )}

      {/* 4. Modal View Specific Provider Signature */}
      {selectedRecipientSignature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-card rounded-2xl border border-border shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div className="flex items-center gap-2">
                <Shield className="size-5 text-primary" />
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground">
                    تفاصيل توقيع الخبيرة
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedRecipientSignature.recipient.user?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecipientSignature(null)}
                className="rounded-full p-2 text-muted-foreground hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {selectedRecipientSignature.loading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <Loader2 className="size-8 animate-spin text-primary" />
                  <p className="mt-3 text-sm font-medium text-muted-foreground">
                    جاري جلب تفاصيل التوقيع...
                  </p>
                </div>
              ) : selectedRecipientSignature.error ? (
                <div className="rounded-xl bg-warning/5 p-4 border border-warning/30 text-center space-y-2">
                  <AlertCircle className="size-8 text-warning mx-auto" />
                  <p className="text-sm font-semibold text-warning">
                    {selectedRecipientSignature.error}
                  </p>
                  <p className="text-xs text-warning/80">
                    لم يكتمل توقيع هذا العقد من قِبل الخبيرة بعد.
                  </p>
                </div>
              ) : selectedRecipientSignature.signature ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-success/5 p-3.5 border border-success/30 flex items-center gap-2.5 text-success">
                    <CheckCircle2 className="size-5 shrink-0 text-success" />
                    <span className="text-xs font-semibold">
                      العقد موقّع رسمياً ومقبول إلكترونياً
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs text-muted-foreground bg-muted/40 p-4 rounded-xl border border-border">
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <span>الاسم الكامل للتوقيع:</span>
                      <span className="font-bold text-foreground">
                        {selectedRecipientSignature.signature.fullName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <span>رقم الهوية الوطنية / الإقامة:</span>
                      <span className="font-mono font-semibold text-foreground">
                        {selectedRecipientSignature.signature.identityNumber}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <span>إقرار القبول والموافقة:</span>
                      <span className="font-semibold text-success flex items-center gap-1">
                        <Check className="size-3.5" />
                        تم القبول
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>تاريخ التوقيع:</span>
                      <span className="font-medium text-foreground">
                        {formatBookingDate(
                          selectedRecipientSignature.signature.acceptedAt ||
                          selectedRecipientSignature.signature.createdAt
                        )}
                      </span>
                    </div>
                  </div>

                  {selectedRecipientSignature.signature.signedPdfUrl && (
                    <Button
                      variant="default"
                      className="w-full gap-2 bg-success hover:bg-success/90 text-success-foreground"
                      onClick={() =>
                        window.open(
                          getFileUrl(selectedRecipientSignature.signature?.signedPdfUrl),
                          '_blank'
                        )
                      }
                    >
                      <Download className="size-4" />
                      <span>فتح / تحميل العقد الموقّع</span>
                    </Button>
                  )}
                </div>
              ) : null}

              <div className="pt-2 border-t border-border flex justify-end">
                <Button variant="outline" onClick={() => setSelectedRecipientSignature(null)}>
                  إغلاق
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
