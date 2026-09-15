export interface ServiceCategory {
    id: string
    name: string
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface Service {
    id: string
    categoryId: string
    name: string
    description: string
    image?: string | null
    isActive: boolean
    createdAt: string
    updatedAt: string
    category: ServiceCategory
}