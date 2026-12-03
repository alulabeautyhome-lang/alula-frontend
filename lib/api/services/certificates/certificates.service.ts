import { httpClient } from '../../http/http.client'
import type { Certificate } from './certificates.type'

export const certificatesService = {
    async create(name: string, file?: File) {
        const formData = new FormData()

        formData.append('name', name)

        if (file) {
            formData.append('image', file)
        }

        const response = await httpClient.post<Certificate>(
            '/certificates',
            formData,
        )
        return { ...response, data: withFrontendMediaPath(response.data) }
    },

    async getMyCertificates() {
        const response = await httpClient.get<Certificate[]>('/certificates/me')
        return { ...response, data: response.data.map(withFrontendMediaPath) }
    },

    async getProviderCertificates(providerId: string) {
        const response = await httpClient.get<Certificate[]>(
            `/certificates/provider/${providerId}`,
        )
        return { ...response, data: response.data.map(withFrontendMediaPath) }
    },

    delete(id: string) {
        return httpClient.delete<{ message: string }>(
            `/certificates/${id}`,
        )
    },
}

function withFrontendMediaPath(certificate: Certificate): Certificate {
    return {
        ...certificate,
        imageUrl: certificate.imageUrl?.startsWith('/api/')
            ? certificate.imageUrl.replace(/^\/api\//, '/api/backend/')
            : certificate.imageUrl,
    }
}
