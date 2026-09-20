import { httpClient } from '../../http/http.client'
import type { PortfolioItem } from './portfolio.type'

export const portfolioService = {
    create(file: File) {
        const formData = new FormData()
        formData.append('image', file)

        return httpClient.post<PortfolioItem>('/portfolio', formData)
    },

    getMyPortfolio() {
        return httpClient.get<PortfolioItem[]>('/portfolio/me')
    },

    getProviderPortfolio(providerId: string) {
        return httpClient.get<PortfolioItem[]>(
            `/portfolio/provider/${providerId}`,
        )
    },

    delete(id: string) {
        return httpClient.delete<{ message: string }>(
            `/portfolio/${id}`,
        )
    },
}