import { httpClient } from '@/lib/api/http/http.client'
import type { City } from './cities.type'

export async function getCities(): Promise<City[]> {
    const response = await httpClient.get<City[]>('/cities')

    return response.data
}

export async function getAllCitiesForAdmin(): Promise<City[]> {
    const response = await httpClient.get<City[]>('/cities/admin/all')

    return response.data
}

export async function createCity(name: string): Promise<City> {
    const response = await httpClient.post<City>('/cities', {
        name,
    })

    return response.data
}

export async function updateCity(
    id: string,
    name: string
): Promise<City> {
    const response = await httpClient.patch<City>(`/cities/${id}`, {
        name,
    })

    return response.data
}

export async function deactivateCity(id: string): Promise<City> {
    const response = await httpClient.patch<City>(
        `/cities/${id}/deactivate`
    )

    return response.data
}

export async function activateCity(id: string): Promise<City> {
    const response = await httpClient.patch<City>(
        `/cities/${id}/activate`
    )

    return response.data
}