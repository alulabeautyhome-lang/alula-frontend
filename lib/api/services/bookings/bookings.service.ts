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

    async getMyBookings(): Promise<GetMyBookingsResponse> {
        const response =
            await httpClient.get<GetMyBookingsResponse>(
                '/bookings/my',
            );

        return response.data;
    },

    async getProviderBookings(): Promise<GetProviderBookingsResponse> {
        const response =
            await httpClient.get<GetProviderBookingsResponse>(
                '/bookings/provider',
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
};