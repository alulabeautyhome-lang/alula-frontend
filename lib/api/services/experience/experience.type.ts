export interface ProviderExperience {
    id: string
    providerId: string
    years: number | null
    description: string | null
    createdAt: string
    updatedAt: string
}

export interface UpsertExperiencePayload {
    years?: number
    description?: string
}