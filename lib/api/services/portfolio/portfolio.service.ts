import { httpClient } from '../../http/http.client'
import type { PortfolioItem } from './portfolio.type'

export const portfolioService = {
    async create(file: File) {
        const formData = new FormData()
        formData.append('image', file)

        const response = await httpClient.post<PortfolioItem>('/portfolio', formData)
        return { ...response, data: withFrontendMediaPath(response.data) }
    },

    async getMyPortfolio() {
        const response = await httpClient.get<PortfolioItem[]>('/portfolio/me')
        return { ...response, data: response.data.map(withFrontendMediaPath) }
    },

    async getProviderPortfolio(providerId: string) {
        const response = await httpClient.get<PortfolioItem[]>(
            `/portfolio/provider/${providerId}`,
        )
        return { ...response, data: response.data.map(withFrontendMediaPath) }
    },

    delete(id: string) {
        return httpClient.delete<{ message: string }>(
            `/portfolio/${id}`,
        )
    },
}

function withFrontendMediaPath(item: PortfolioItem): PortfolioItem {
    return {
        ...item,
        imageUrl: item.imageUrl?.startsWith('/api/')
            ? item.imageUrl.replace(/^\/api\//, '/api/backend/')
            : item.imageUrl,
    }
}
