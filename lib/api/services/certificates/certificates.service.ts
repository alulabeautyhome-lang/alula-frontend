import { httpClient } from '../../http/http.client'
import type { Certificate } from './certificates.type'

export const certificatesService = {
    create(name: string, file?: File) {
        const formData = new FormData()

        formData.append('name', name)

        if (file) {
            formData.append('image', file)
        }

        return httpClient.post<Certificate>(
            '/certificates',
            formData,
        )
    },

    getMyCertificates() {
        return httpClient.get<Certificate[]>('/certificates/me')
    },

    getProviderCertificates(providerId: string) {
        return httpClient.get<Certificate[]>(
            `/certificates/provider/${providerId}`,
        )
    },

    delete(id: string) {
        return httpClient.delete<{ message: string }>(
            `/certificates/${id}`,
        )
    },
}