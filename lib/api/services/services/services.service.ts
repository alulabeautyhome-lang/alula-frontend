import { httpClient } from '@/lib/api/http/http.client'
import type { Service } from './services.type'

export async function getServices(): Promise<Service[]> {
    const response = await httpClient.get<Service[]>('/services')

    return response.data
}

// admin
export async function getAllServicesForAdmin(): Promise<Service[]> {
    const response = await httpClient.get<Service[]>('/services/admin/all')

    return response.data
}

export async function createService(
    categoryId: string,
    name: string,
    description?: string
): Promise<Service> {
    const response = await httpClient.post<Service>('/services', {
        categoryId,
        name,
        description,
    })

    return response.data
}

export async function updateService(
    id: string,
    categoryId: string,
    name: string,
    description?: string
): Promise<Service> {
    const response = await httpClient.patch<Service>(`/services/${id}`, {
        categoryId,
        name,
        description,
    })

    return response.data
}

export async function deactivateService(id: string): Promise<Service> {
    const response = await httpClient.patch<Service>(
        `/services/${id}/deactivate`
    )

    return response.data
}

export async function activateService(id: string): Promise<Service> {
    const response = await httpClient.patch<Service>(
        `/services/${id}/activate`
    )

    return response.data
}