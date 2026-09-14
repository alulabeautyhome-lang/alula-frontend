import { httpClient } from '@/lib/api/http/http.client'
import type { ProviderService } from './provider-services.type'

export async function getMyProviderServices(): Promise<ProviderService[]> {
    const response = await httpClient.get<ProviderService[]>(
        '/provider-services/me'
    )

    return response.data
}

export async function createProviderService(
    serviceId: string,
    price: number,
    duration: number
): Promise<ProviderService> {
    const response = await httpClient.post<ProviderService>(
        '/provider-services',
        {
            serviceId,
            price,
            duration,
        }
    )

    return response.data
}

export async function updateProviderService(
    id: string,
    price: number,
    duration: number
): Promise<ProviderService> {
    const response = await httpClient.patch<ProviderService>(
        `/provider-services/${id}`,
        {
            price,
            duration,
        }
    )

    return response.data
}

export async function deactivateProviderService(
    id: string
): Promise<ProviderService> {
    const response = await httpClient.patch<ProviderService>(
        `/provider-services/${id}/deactivate`
    )

    return response.data
}

export async function activateProviderService(
    id: string
): Promise<ProviderService> {
    const response = await httpClient.patch<ProviderService>(
        `/provider-services/${id}/activate`
    )

    return response.data
}