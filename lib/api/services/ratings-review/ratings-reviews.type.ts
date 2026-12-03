
export type ReviewCommentStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface CreateReviewPayload {
    bookingId: string
    rating: number
    comment?: string
}

export interface ReviewProvider {
    id: string
    name: string
    profileImage: string | null
}

export interface ReviewCustomer {
    id: string
    name: string
    profileImage: string | null
}

export interface ReviewBooking {
    id: string
    date: string
    startTime: string
    endTime: string
}

export interface Review {
    id: string
    customerId: string
    providerId: string
    bookingId: string
    rating: number
    comment: string | null
    commentStatus: ReviewCommentStatus
    createdAt: string
    updatedAt: string
}

export interface MyReview extends Review {
    provider: ReviewProvider
    booking: ReviewBooking
}

export interface ProviderReview extends Review {
    customer: ReviewCustomer
}

export interface ProviderRatingSummary {
    averageRating: number
    totalReviews: number
}

export type MyReviewsResponse = PaginatedData<MyReview>
export type ProviderReviewsResponse = PaginatedData<ProviderReview>

import type { PaginatedData } from '@/lib/api/pagination'
