import { httpClient } from '../../http/http.client'
import type {
    ProviderExperience,
    UpsertExperiencePayload,
} from './experience.type'

export const experienceService = {
    upsertMyExperience(data: UpsertExperiencePayload) {
        return httpClient.put<ProviderExperience>(
            '/experience/me',
            data,
        )
    },

    getMyExperience() {
        return httpClient.get<ProviderExperience | null>(
            '/experience/me',
        )
    },

    deleteMyExperience() {
        return httpClient.delete<{ message: string }>(
            '/experience/me',
        )
    },

    getProviderExperience(providerId: string) {
        return httpClient.get<ProviderExperience | null>(
            `/experience/provider/${providerId}`,
        )
    },
}