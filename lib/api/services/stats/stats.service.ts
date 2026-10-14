import { httpClient } from '../../http/http.client'
import type { AdminDashboardStats, ProviderDashboardStats, PublicStats } from './stats.type'

export const statsService = {
    async getPublicStats(): Promise<PublicStats> {
        const response = await httpClient.get<PublicStats>('/public/stats')
        return response.data
    },

    async getAdminDashboardStats(): Promise<AdminDashboardStats> {
        const response = await httpClient.get<AdminDashboardStats>('/admin/dashboard/stats')
        return response.data
    },

    async getProviderDashboardStats(): Promise<ProviderDashboardStats> {
        const response = await httpClient.get<ProviderDashboardStats>('/providers/me/dashboard/stats')
        return response.data
    },
}
