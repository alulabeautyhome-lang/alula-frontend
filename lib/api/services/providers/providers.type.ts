
export type ServiceMode =
    | 'HOME'
    | 'CLIENT_HOME'
    | 'SALON'
    | 'HOME_AND_CLIENT_HOME'

export interface GetProvidersParams {
    search?: string
    cityId?: string
    serviceMode?: ServiceMode
    serviceId?: string
    categoryId?: string
    minPrice?: number
    maxPrice?: number
    page?: number
    limit?: number
}

export interface ProviderProfile {
    id: string
    userId: string
    bio: string | null
    serviceMode: ServiceMode
    serviceCityId: string
    locationAddress: string | null
    locationLatitude: number | string | null
    locationLongitude: number | string | null
    salonName: string | null
    providerStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED' | null
    isActive?: boolean
    hasActiveContract?: boolean
    rejectionReason: string | null
    createdAt: string
    updatedAt: string
}


export interface UpdateProviderProfileData {
    bio?: string
    serviceMode?: ServiceMode
    serviceCityId?: string
    locationAddress?: string
    locationLatitude?: number
    locationLongitude?: number
    salonName?: string
}

export interface WorkingHour {
    id: string
    dayOfWeek: number
    isActive: boolean
    startTime: string | null
    endTime: string | null
}

export interface UpdateWorkingHoursData {
    workingHours: {
        dayOfWeek: number
        isActive: boolean
        startTime?: string
        endTime?: string
    }[]
}

export interface ProviderServiceCategory {
    id: string
    name: string
}

export interface ProviderServiceDetails {
    id: string
    name: string
    description: string | null
    category: ProviderServiceCategory
}

export interface ProviderServiceItem {
    id: string
    price: string
    duration: number
    service: ProviderServiceDetails
}

export interface ProviderListItem {
    id: string
    name: string
    profileImage: string | null
    providerProfile: {
        bio: string | null
        serviceMode: ServiceMode
        serviceCity: {
            id: string
            name: string
        } | null
    } | null
    providerServices: ProviderServiceItem[]
}
import type { PaginationMeta } from '@/lib/api/pagination'

export interface ProvidersPaginationMeta extends PaginationMeta {}

export interface ProvidersResponse {
    data: ProviderListItem[]
    meta?: ProvidersPaginationMeta
    // Fallbacks if flat
    items?: ProviderListItem[]
    total?: number
    page?: number
    limit?: number
    totalPages?: number
}
export interface ProviderDetails {
    id: string
    name: string
    profileImage: string | null
    providerProfile: {
        bio: string | null
        serviceMode: ServiceMode
        locationAddress: string | null
        locationLatitude: number | string | null
        locationLongitude: number | string | null
        salonName: string | null
        serviceCity: {
            id: string
            name: string
        } | null
    } | null
    providerServices: ProviderServiceItem[]
    workingHours: {
        dayOfWeek: number
        isActive: boolean
        startTime: string | null
        endTime: string | null
    }[]
}
