import { httpClient } from '@/lib/api/http/http.client'

import type {
    ProviderProfile,
    UpdateProviderProfileData,
    UpdateWorkingHoursData,
    WorkingHour,
    ProviderListItem,
    ProvidersResponse,
    ProviderDetails,
} from './providers.type'

export async function getProviders(
    search = '',
    page = 1,
    limit = 9
): Promise<ProvidersResponse> {
    const response = await httpClient.get<ProvidersResponse>(
        '/providers',
        {
            params: {
                search,
                page,
                limit,
            },
        }
    )

    return response.data
}

export async function getMyProviderProfile(): Promise<ProviderProfile> {
    const response = await httpClient.get<ProviderProfile>(
        '/providers/me/profile'
    )

    return response.data
}

export async function updateMyProviderProfile(
    data: UpdateProviderProfileData
): Promise<ProviderProfile> {
    const response = await httpClient.patch<ProviderProfile>(
        '/providers/me/profile',
        data
    )

    return response.data
}

export async function getMyWorkingHours(): Promise<WorkingHour[]> {
    const response = await httpClient.get<WorkingHour[]>(
        '/providers/me/working-hours'
    )

    return response.data
}

export async function updateMyWorkingHours(
    data: UpdateWorkingHoursData
): Promise<WorkingHour[]> {
    const response = await httpClient.patch<WorkingHour[]>(
        '/providers/me/working-hours',
        data
    )

    return response.data
}
export async function getProviderDetails(
    id: string
): Promise<ProviderDetails> {
    const response = await httpClient.get<ProviderDetails>(
        `/providers/${id}`
    )

    return response.data
}