import { httpClient } from '../../http/http.client';
import type {
    AvailableSlotsResponse,
    BookingActionResponse,
    BookingDetailsResponse,
    CreateBookingRequest,
    CreateBookingResponse,
    GetMyBookingsResponse,
    GetProviderBookingsResponse,
} from './bookings.type';
import type { PaginationParams } from '@/lib/api/pagination'
import { normalizePaginationParams } from '@/lib/api/pagination'

export const bookingsService = {
    async createBooking(
        data: CreateBookingRequest,
    ): Promise<CreateBookingResponse> {
        const response = await httpClient.post<CreateBookingResponse>(
            '/bookings',
            data,
        );

        return response.data;
    },

    async getMyBookings(params: PaginationParams = {}): Promise<GetMyBookingsResponse> {
        const response =
            await httpClient.get<GetMyBookingsResponse>(
                '/bookings/my',
                { params: normalizePaginationParams(params) },
            );

        return response.data;
    },

    async getProviderBookings(params: PaginationParams = {}): Promise<GetProviderBookingsResponse> {
        const response =
            await httpClient.get<GetProviderBookingsResponse>(
                '/bookings/provider',
                { params: normalizePaginationParams(params) },
            );

        return response.data;
    },

    async getAvailableSlots(
        providerServiceId: string,
        date: string,
    ): Promise<AvailableSlotsResponse> {
        const response =
            await httpClient.get<AvailableSlotsResponse>(
                '/bookings/available-slots',
                {
                    params: {
                        providerServiceId,
                        date,
                    },
                },
            );

        return response.data;
    },

    async acceptBooking(
        bookingId: string,
    ): Promise<BookingActionResponse> {
        const response =
            await httpClient.patch<BookingActionResponse>(
                `/bookings/${bookingId}/accept`,
            );

        return response.data;
    },

    async rejectBooking(
        bookingId: string,
    ): Promise<BookingActionResponse> {
        const response =
            await httpClient.patch<BookingActionResponse>(
                `/bookings/${bookingId}/reject`,
            );

        return response.data;
    },

    async cancelBooking(
        bookingId: string,
    ): Promise<BookingActionResponse> {
        const response =
            await httpClient.patch<BookingActionResponse>(
                `/bookings/${bookingId}/cancel`,
            );

        return response.data;
    },

    async completeBooking(
        bookingId: string,
    ): Promise<BookingActionResponse> {
        const response =
            await httpClient.patch<BookingActionResponse>(
                `/bookings/${bookingId}/complete`,
            );

        return response.data;
    },

    async getBookingDetails(
        bookingId: string,
    ): Promise<BookingDetailsResponse> {
        const response =
            await httpClient.get<BookingDetailsResponse>(
                `/bookings/${bookingId}`,
            );

        return response.data;
    },

    async confirmPayment(
        bookingId: string,
    ): Promise<BookingActionResponse> {
        const response =
            await httpClient.patch<BookingActionResponse>(
                `/admin/bookings/${bookingId}/confirm-payment`,
            );

        return response.data;
    },
};
