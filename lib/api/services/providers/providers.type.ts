
export type ServiceMode =
    | 'HOME'
    | 'CLIENT_HOME'
    | 'SALON'
    | 'HOME_AND_CLIENT_HOME'

export interface ProviderProfile {
    id: string
    bio: string | null
    serviceMode: ServiceMode
    serviceCityId: string
    locationAddress: string | null
    locationLatitude: number | string | null
    locationLongitude: number | string | null
    salonName: string | null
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
