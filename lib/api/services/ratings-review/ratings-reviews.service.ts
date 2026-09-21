import { httpClient } from '../../http/http.client';
import type {
    CreateReviewPayload,
    MyReview,
    ProviderRatingSummary,
    ProviderReview,
    Review,
} from './ratings-reviews.type';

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

    async getMyReviews(): Promise<MyReview[]> {
        const response =
            await httpClient.get<MyReview[]>(
                '/ratings-reviews/me',
            );

        return response.data;
    },

    async getProviderReviews(
        providerId: string,
    ): Promise<ProviderReview[]> {
        const response =
            await httpClient.get<ProviderReview[]>(
                `/ratings-reviews/provider/${providerId}`,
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

    async getMyPendingReviews(): Promise<ProviderReview[]> {
        const response =
            await httpClient.get<ProviderReview[]>(
                '/ratings-reviews/provider/me/pending',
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
