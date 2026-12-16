
export type ProviderStatus =
    | 'PENDING'
    | 'APPROVED'
    | 'REJECTED'
    | 'SUSPENDED'

export interface AdminProviderProfile {
    id: string
    userId: string
    bio: string | null
    serviceMode: string
    locationAddress: string | null
    locationLatitude: number | null
    locationLongitude: number | null
    salonName: string | null
    serviceCityId: string
    rejectionReason?: string | null
    serviceCity: {
        id: string
        name: string
        isActive: boolean
        createdAt: string
        updatedAt: string
    }
}

export interface AdminProviderService {
    id: string
    providerId: string
    serviceId: string
    price: number
    duration: number
    isActive: boolean
    createdAt: string
    updatedAt: string
    service: {
        id: string
        name: string
        description: string | null
        isActive: boolean
        category: {
            id: string
            name: string
            isActive: boolean
        }
    }
}

export interface AdminProviderWorkingHour {
    id: string
    providerId: string
    dayOfWeek: number
    isActive: boolean
    startTime: string | null
    endTime: string | null
}

export type ProviderContractSummaryStatus =
    | 'ACTIVE'
    | 'PENDING_SIGNATURE'
    | 'SCHEDULED'
    | 'EXPIRED'
    | 'NONE'

export interface AdminProviderContractAssignment {
    id: string
    status: 'LEGACY' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'REVOKED'
    sentAt: string | null
    effectiveFrom: string | null
    effectiveUntil: string | null
    createdAt: string
    signatureAcceptedAt: string | null
    contract: {
        id: string
        title: string
        version: number
        startDate: string
        endDate: string | null
    }
}

export interface AdminProviderContractSummary {
    status: ProviderContractSummaryStatus
    activeContract: AdminProviderContractAssignment | null
    pendingContract: AdminProviderContractAssignment | null
    scheduledContract: AdminProviderContractAssignment | null
    expiredContract: AdminProviderContractAssignment | null
    latestContract: AdminProviderContractAssignment | null
}

export interface AdminProviderStatusAudit {
    id: string
    previousIsActive: boolean
    newIsActive: boolean
    reason: string | null
    createdAt: string
    actor: { id: string; name: string }
}

export interface AdminProviderLifecycleAudit {
    id: string
    eventType: string
    providerId: string | null
    actorId: string | null
    contractId: string | null
    recipientId: string | null
    effectiveAt: string | null
    previousState: string | null
    newState: string | null
    reason: string | null
    createdAt: string
    actor: { id: string; name: string } | null
    contract: { id: string; version: number; title: string } | null
    recipient: {
        id: string
        status: string
        effectiveFrom: string | null
        effectiveUntil: string | null
        rejectedAt: string | null
    } | null
}

export interface ProviderAuditResponse<T> {
    data: T[]
    meta: PaginationMeta
}

export interface AdminProvider {
    id: string
    name: string
    email: string
    phone: string | null
    profileImage: string | null
    role: 'PROVIDER'
    providerStatus: ProviderStatus
    rejectionReason?: string | null
    adminSuspensionReason?: string | null
    isActive: boolean
    createdAt: string
    updatedAt: string

    providerProfile: AdminProviderProfile | null
    // Older or partially deployed API responses may omit this enrichment.
    contractSummary?: AdminProviderContractSummary | null

    providerServices: AdminProviderService[]

    workingHours: AdminProviderWorkingHour[]
}
import type { PaginatedData, PaginationMeta } from '@/lib/api/pagination'

export type AdminProvidersResponse = PaginatedData<AdminProvider>
