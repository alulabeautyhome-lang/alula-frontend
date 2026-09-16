export interface User {
    id: string
    name: string
    email: string
    phone: string | null
    profileImage: string | null
    role: 'CUSTOMER' | 'PROVIDER' | 'ADMIN'
    providerStatus: string | null
    isActive: boolean
    createdAt: string
    updatedAt: string
    profileImagePublicId: string | null
}

export interface UpdateUserProfileData {
    name?: string
    email?: string
    phone?: string
    profileImage?: string
}

export interface UpdatePasswordData {
    currentPassword: string
    newPassword: string
}

export interface UpdatePasswordResponse {
    message: string
}