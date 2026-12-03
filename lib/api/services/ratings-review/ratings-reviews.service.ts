import { httpClient } from '../../http/http.client';
import type {
    CreateReviewPayload,
    ProviderRatingSummary,
    Review,
} from './ratings-reviews.type';
import type { PaginationParams } from '@/lib/api/pagination'
import { normalizePaginationParams } from '@/lib/api/pagination'

export const ratingsReviewsService = {
    async createReview(
        data: CreateReviewPayload,
    ): Promise<Review> {
        const response = await httpClient.post<Review>(
            '/ratings-reviews',
            data,
        );

        return response.data;
    },

    async getMyReviews(params: PaginationParams = {}): Promise<import('./ratings-reviews.type').MyReviewsResponse> {
        const response =
            await httpClient.get<import('./ratings-reviews.type').MyReviewsResponse>(
                '/ratings-reviews/me', { params: normalizePaginationParams(params) },
            );

        return response.data;
    },

    async getProviderReviews(
        providerId: string, params: PaginationParams = {},
    ): Promise<import('./ratings-reviews.type').ProviderReviewsResponse> {
        const response =
            await httpClient.get<import('./ratings-reviews.type').ProviderReviewsResponse>(
                `/ratings-reviews/provider/${providerId}`, { params: normalizePaginationParams(params) },
            );

        return response.data;
    },

    async getProviderRatingSummary(
        providerId: string,
    ): Promise<ProviderRatingSummary> {
        const response =
            await httpClient.get<ProviderRatingSummary>(
                `/ratings-reviews/provider/${providerId}/summary`,
            );

        return response.data;
    },

    async getMyPendingReviews(params: PaginationParams = {}): Promise<import('./ratings-reviews.type').ProviderReviewsResponse> {
        const response =
            await httpClient.get<import('./ratings-reviews.type').ProviderReviewsResponse>(
                '/ratings-reviews/provider/me/pending', { params: normalizePaginationParams(params) },
            );

        return response.data;
    },

    async approveComment(
        reviewId: string,
    ): Promise<Review> {
        const response =
            await httpClient.patch<Review>(
                `/ratings-reviews/${reviewId}/approve`,
            );

        return response.data;
    },

    async rejectComment(
        reviewId: string,
    ): Promise<Review> {
        const response =
            await httpClient.patch<Review>(
                `/ratings-reviews/${reviewId}/reject`,
            );

        return response.data;
    },
};
