import { httpClient } from '@/lib/api/http/http.client'
import type {
    UpdatePasswordData,
    UpdatePasswordResponse,
    UpdateUserProfileData,
    User,
} from './users.type'

export async function getMyProfile(): Promise<User> {
    const response = await httpClient.get<User>('/users/me')

    return response.data
}

export async function updateMyProfile(
    data: UpdateUserProfileData
): Promise<User> {
    const payload: UpdateUserProfileData = {}

    if (data.name !== undefined && data.name.trim() !== '') {
        payload.name = data.name.trim()
    }
    if (data.phone !== undefined && data.phone.trim() !== '') {
        payload.phone = data.phone.trim()
    }
    if (data.profileImage !== undefined && data.profileImage.trim() !== '') {
        payload.profileImage = data.profileImage.trim()
    }

    const response = await httpClient.patch<User>('/users/me', payload)

    return response.data
}

export async function requestMyEmailChange(email: string): Promise<void> {
    await httpClient.post('/users/me/email-change', { email: email.trim() })
}

export async function updateMyPassword(
    data: UpdatePasswordData
): Promise<UpdatePasswordResponse> {
    const response = await httpClient.patch<UpdatePasswordResponse>(
        '/users/me/password',
        data
    )

    return response.data
}
export async function updateMyProfileImage(
    file: File
): Promise<User> {
    const formData = new FormData()

    formData.append('file', file)

    const response = await httpClient.patch<User>(
        '/users/me/profile-image',
        formData
    )

    return response.data
}
export async function removeMyProfileImage(): Promise<User> {
    const response = await httpClient.delete<User>(
        '/users/me/profile-image'
    )

    return response.data
}
