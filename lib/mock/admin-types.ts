import { WorkingDayConfig } from './types'

export type UserStatus = 'active' | 'suspended'

export type ProviderStatus = 'pending' | 'approved' | 'rejected' | 'suspended'

export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed'

export type PaymentStatus = 'pending' | 'paid' | 'rejected' | 'refunded'

export type PaymentMethod = 'bank_transfer' | 'cash' | 'mada' | 'apple_pay'

export interface AdminUser {
  id: string
  name: string
  email: string
  avatar: string
  role: string
}

export interface PlatformUser {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  registeredAt: string
  status: UserStatus
  totalBookings: number
  completedBookings: number
  cancelledBookings: number
}

export interface AdminProviderService {
  serviceId: string
  serviceName: string
  categoryName: string
  price: number
  estimatedDuration: string
}

export interface AdminProvider {
  id: string
  name: string
  email: string
  phone: string
  bio: string
  image: string
  experience: string
  cityId: string
  cityName: string
  serviceAreas: string[] // e.g. ["حي المنشية", "حي العزيزية"]
  workingHoursText: string
  workingHours: WorkingDayConfig[]
  services: AdminProviderService[]
  portfolio: string[]
  status: ProviderStatus
  rejectionReason?: string
  rating: number
  reviewsCount: number
  createdAt: string
  termsAcceptedVersion: string
  termsAcceptedDate: string
}

export interface AdminCategory {
  id: string
  slug: string
  name: string
  description: string
  image: string
  iconName?: string
  status: 'active' | 'disabled'
  servicesCount: number
  displayOrder: number
}

export interface AdminService {
  id: string
  categoryId: string
  categoryName: string
  name: string
  description: string
  estimatedDuration: string
  status: 'active' | 'disabled'
  providersCount: number
  image?: string
}

export interface AdminServiceRequest {
  id: string
  providerId: string
  providerName: string
  providerAvatar?: string
  serviceName: string
  categoryId: string
  categoryName: string
  description: string
  estimatedDuration: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  rejectionReason?: string
}

export interface AdminArea {
  id: string
  cityId: string
  cityName: string
  name: string
  status: 'active' | 'disabled'
  providersCount: number
}

export interface AdminCity {
  id: string
  name: string
  status: 'active' | 'disabled'
  areasCount: number
  providersCount: number
}

export interface AdminBooking {
  id: string
  bookingNumber: string
  customerName: string
  customerPhone: string
  customerAvatar?: string
  providerId: string
  providerName: string
  providerAvatar?: string
  serviceId: string
  serviceName: string
  categoryName: string
  date: string
  time: string
  city: string
  area: string
  detailedAddress?: string
  amount: number
  platformCommissionPercentage: number
  platformCommissionAmount: number
  providerAmount: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  status: BookingStatus
  bankProofUrl?: string
  bankTransferRef?: string
  notes?: string
  createdAt: string
}

export interface AdminPayment {
  id: string
  bookingId: string
  bookingNumber: string
  customerName: string
  providerName: string
  serviceName: string
  amount: number
  paymentMethod: PaymentMethod
  status: PaymentStatus
  transferReference?: string
  proofImage?: string
  date: string
  verifiedAt?: string
}

export interface CommissionSettings {
  platformCommissionPercentage: number
  providerPercentage: number
  lastUpdated: string
  updatedBy: string
}

export interface TermsVersion {
  version: string
  status: 'active' | 'archived'
  createdDate: string
  updatedDate: string
  title: string
  summary: string[]
  fullText: string
}

export interface PlatformStats {
  totalCustomers: number
  totalProviders: number
  pendingProviders: number
  totalBookings: number
  newBookings: number
  confirmedBookings: number
  completedBookings: number
  totalPaymentsAmount: number
  pendingServiceRequests: number
  pendingBankTransfers: number
}
