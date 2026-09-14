import { httpClient } from '@/lib/api/http/http.client'
import type { Category } from './categories.type'

export async function getCategories(): Promise<Category[]> {
    const response = await httpClient.get<Category[]>('/categories')

    return response.data
}

export async function getAllCategoriesForAdmin(): Promise<Category[]> {
    const response = await httpClient.get<Category[]>('/categories/admin/all')

    return response.data
}

export async function createCategory(name: string): Promise<Category> {
    const response = await httpClient.post<Category>('/categories', {
        name,
    })

    return response.data
}

export async function updateCategory(
    id: string,
    name: string
): Promise<Category> {
    const response = await httpClient.patch<Category>(`/categories/${id}`, {
        name,
    })

    return response.data
}

export async function deactivateCategory(id: string): Promise<Category> {
    const response = await httpClient.patch<Category>(
        `/categories/${id}/deactivate`
    )

    return response.data
}

export async function activateCategory(id: string): Promise<Category> {
    const response = await httpClient.patch<Category>(
        `/categories/${id}/activate`
    )

    return response.data
}