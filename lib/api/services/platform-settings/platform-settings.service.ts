import { httpClient } from '@/lib/api/http/http.client'
import type {
  AdminPlatformSettings,
  PublicPlatformSettings,
  UpdatePlatformSettingsRequest,
} from './platform-settings.type'

export const platformSettingsService = {
  async getPublic(): Promise<PublicPlatformSettings> {
    const response = await httpClient.get<PublicPlatformSettings>('/settings/public')
    return response.data
  },

  async getAdmin(): Promise<AdminPlatformSettings> {
    const response = await httpClient.get<AdminPlatformSettings>('/admin/settings')
    return response.data
  },

  async update(data: UpdatePlatformSettingsRequest): Promise<AdminPlatformSettings> {
    const response = await httpClient.patch<AdminPlatformSettings>(
      '/admin/settings',
      data,
    )
    return response.data
  },
}
