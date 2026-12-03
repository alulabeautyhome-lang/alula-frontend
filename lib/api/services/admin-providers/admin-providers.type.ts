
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

export interface AdminProvider {
    id: string
    name: string
    email: string
    phone: string | null
    profileImage: string | null
    role: 'PROVIDER'
    providerStatus: ProviderStatus
    rejectionReason?: string | null
    isActive: boolean
    createdAt: string
    updatedAt: string

    providerProfile: AdminProviderProfile | null

    providerServices: AdminProviderService[]

    workingHours: AdminProviderWorkingHour[]
}
import type { PaginatedData } from '@/lib/api/pagination'

export type AdminProvidersResponse = PaginatedData<AdminProvider>
