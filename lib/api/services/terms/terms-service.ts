import { httpClient } from '@/lib/api/http/http.client';
import type {
    Terms,
    TermsAcceptancesResponse,
} from './terms-type';
import type { PaginationParams } from '@/lib/api/pagination'
import { normalizePaginationParams } from '@/lib/api/pagination'
import type { PaginationMeta } from '@/lib/api/pagination'

export const termsService = {
    getCurrentTerms() {
        return httpClient.get<Terms>('/terms/current');
    },

    getAllTerms(params: PaginationParams = {}) {
        return httpClient.get<{ items: Terms[]; meta: PaginationMeta }>('/terms', { params: normalizePaginationParams(params) });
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

    createTextTerms(content: string) {
        return httpClient.post<Terms>('/terms/text', { content });
    },
};

export async function getCurrentTerms(): Promise<Terms> {
    const response = await termsService.getCurrentTerms();
    return response.data;
}

export async function getAllTerms(params: PaginationParams = {}): Promise<{ items: Terms[]; meta: PaginationMeta }> {
    const response = await termsService.getAllTerms(params);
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

export async function createTextTerms(content: string): Promise<Terms> {
    const response = await termsService.createTextTerms(content);
    return response.data;
}
