export interface PublicStats {
    providers: number
    customers: number
    categories: number
}

export interface AdminDashboardStats {
    providers: number
    customers: number
    services: number
    cities: number
    bookings: number
    pendingBookings: number
    completedBookings: number
    reviews: number
    pendingReviews: number
}

export interface ProviderDashboardStats {
    todayBookings: number
    upcomingBookings: number
    pendingBookings: number
    acceptedBookings: number
    completedBookings: number
    cancelledBookings: number
    rejectedBookings: number
    expiredBookings: number
    reviews: number
    averageRating: number
    activeServices: number
}
