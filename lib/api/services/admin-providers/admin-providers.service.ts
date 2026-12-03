
import { httpClient } from '@/lib/api/http/http.client'
import type { AdminProvider, AdminProvidersResponse } from './admin-providers.type'
import type { PaginationParams } from '@/lib/api/pagination'
import { normalizePaginationParams } from '@/lib/api/pagination'

export async function getAllProvidersForAdmin(params: PaginationParams = {}): Promise<AdminProvidersResponse> {
    const response = await httpClient.get<AdminProvidersResponse>(
        '/providers/admin/all', { params: normalizePaginationParams(params) }
    )

    return response.data
}

export async function approveProvider(
    id: string
): Promise<AdminProvider> {
    const response = await httpClient.patch<AdminProvider>(
        `/providers/${id}/approve`
    )

    return response.data
}

export async function rejectProvider(
    id: string,
    reason?: string
): Promise<AdminProvider> {
    const response = await httpClient.patch<AdminProvider>(
        `/providers/${id}/reject`,
        reason ? { reason } : {}
    )

    return response.data
}

export async function suspendProvider(
    id: string
): Promise<AdminProvider> {
    const response = await httpClient.patch<AdminProvider>(
        `/providers/${id}/suspend`
    )

    return response.data
}

export async function reactivateProvider(
    id: string
): Promise<AdminProvider> {
    const response = await httpClient.patch<AdminProvider>(
        `/providers/${id}/reactivate`
    )

    return response.data
}

export async function deactivateProvider(
    id: string
): Promise<AdminProvider> {
    const response = await httpClient.patch<AdminProvider>(
        `/providers/${id}/deactivate`
    )

    return response.data
}

export async function activateProvider(
    id: string
): Promise<AdminProvider> {
    const response = await httpClient.patch<AdminProvider>(
        `/providers/${id}/activate`
    )

    return response.data
}
