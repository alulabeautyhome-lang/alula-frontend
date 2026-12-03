import { httpClient } from '@/lib/api/http/http.client';
import type {
    Terms,
    TermsAcceptancesResponse,
} from './terms-type';
import type { PaginationParams } from '@/lib/api/pagination'
import { normalizePaginationParams } from '@/lib/api/pagination'

export const termsService = {
    getCurrentTerms() {
        return httpClient.get<Terms>('/terms/current');
    },

    getAllTerms() {
        return httpClient.get<Terms[]>('/terms');
    },

    getTermsAcceptances(version: number, params: PaginationParams = {}) {
        return httpClient.get<TermsAcceptancesResponse>(
            `/terms/${version}/acceptances`, { params: normalizePaginationParams(params) },
        );
    },

    uploadTerms(file: File) {
        const formData = new FormData();

        formData.append('file', file);

        return httpClient.post<Terms>(
            '/terms',
            formData,
        );
    },
};

export async function getCurrentTerms(): Promise<Terms> {
    const response = await termsService.getCurrentTerms();
    return response.data;
}

export async function getAllTerms(): Promise<Terms[]> {
    const response = await termsService.getAllTerms();
    return response.data;
}

export async function getTermsAcceptances(version: number, params: PaginationParams = {}): Promise<TermsAcceptancesResponse> {
    const response = await termsService.getTermsAcceptances(version, params);
    return response.data;
}

export async function uploadTerms(file: File): Promise<Terms> {
    const response = await termsService.uploadTerms(file);
    return response.data;
}