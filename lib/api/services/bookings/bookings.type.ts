export type BookingStatus =
    | 'PENDING'
    | 'ACCEPTED'
    | 'REJECTED'
    | 'CANCELLED'
    | 'EXPIRED'
    | 'COMPLETED';

export interface CreateBookingRequest {
    providerServiceId: string;
    date: string;
    startTime: string;
    paymentMethod?: 'CASH' | 'BANK_TRANSFER';
}

export interface BookingProviderService {
    id: string;
    providerId: string;
    serviceId: string;
    price: string;
    duration: number;
    isActive: boolean;
    service?: BookingService;
}

export interface BookingService {
    id: string;
    name: string;
    description?: string | null;
    isActive: boolean;
    category?: BookingCategory;
}

export interface BookingCategory {
    id: string;
    name: string;
}

export interface BookingProvider {
    id: string;
    name: string;
    profileImage?: string | null;
}

export interface BookingCustomer {
    id: string;
    name: string;
    profileImage?: string | null;
}

export interface Booking {
    id: string;
    customerId: string;
    providerServiceId: string;
    date: string;
    startTime: string;
    endTime: string;
    price: string;
    duration: number;
    status: BookingStatus;
    responseDeadline?: string | null;
    cancellationReason?: string | null;
    createdAt: string;
    updatedAt: string;
    paymentMethod?: 'CASH' | 'BANK_TRANSFER';
    paymentStatus?: 'CASH_ON_SERVICE' | 'PENDING_TRANSFER' | 'PAID';

    customer?: BookingCustomer;
    providerService?: BookingProviderService;
}

export interface CreateBookingResponse {
    message: string;
    booking: Booking;
}

export interface GetMyBookingsResponse {
    message: string;
    bookings: Booking[];
    meta: PaginationMeta;
}

export interface GetProviderBookingsResponse {
    message: string;
    bookings: Booking[];
    meta: PaginationMeta;
}

export interface AvailableSlotsResponse {
    message: string;
    date: string;
    duration: number;
    bufferMinutes: number;
    slots: string[];
    slotAvailability?: {
        time: string;
        available: boolean;
    }[];
}

export interface BookingDetailsResponse {
    message: string;
    booking: Booking;
}

export interface BookingActionResponse {
    message: string;
    booking: Booking;
}
import type { PaginationMeta } from '@/lib/api/pagination'
