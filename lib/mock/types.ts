export type ProviderStatus = 'pending' | 'approved' | 'rejected' | 'suspended'

export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed'

export type PaymentStatus = 'paid' | 'pending' | 'cash_on_delivery'

export type PaymentMethod = 'cash' | 'card' | 'apple_pay' | 'stc_pay'

export interface ServiceCategory {
  id: string
  slug: string
  name: string
  subtitle: string
  description: string
  image: string
  tone?: string
}

export interface Service {
  id: string
  categoryId: string
  name: string
  description: string
  defaultPrice: number
  estimatedDuration: string
  isApproved: boolean
}

export interface ServiceRequest {
  id: string
  providerId: string
  serviceName: string
  categoryId: string
  description: string
  estimatedDuration: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
}

export interface ProviderServiceInfo {
  serviceId: string
  price: number
  estimatedDuration: string
  isEnabled: boolean
}

export interface WorkingDayConfig {
  dayIndex: number // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  dayName: string
  isWorking: boolean
  startTime: string // e.g. "09:00"
  endTime: string   // e.g. "18:00"
}

export interface Area {
  id: string
  cityId: string
  name: string
}

export interface City {
  id: string
  name: string
  areas: Area[]
}

export interface Booking {
  id: string
  bookingNumber: string
  customerName: string
  customerPhone: string
  customerAvatar?: string
  serviceId: string
  serviceName: string
  categoryName: string
  providerId: string
  providerName: string
  date: string // e.g. "2026-09-15" or "الخميس، ٢٨ نوفمبر"
  time: string // e.g. "07:00 مساءً" or "19:00"
  city: string
  area: string
  detailedAddress?: string
  price: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  status: BookingStatus
  notes?: string
  rejectionReason?: string
  createdAt: string
}

export interface Provider {
  id: string
  name: string
  email: string
  phone: string
  bio: string
  image: string
  experience: string
  cityId: string
  cityName: string
  serviceAreas: string[] // Area names or IDs
  workingHoursText: string
  workingHours: WorkingDayConfig[]
  serviceIds: string[]
  services: ProviderServiceInfo[]
  portfolio: string[]
  certificates?: string[]
  status: ProviderStatus
  rejectionReason?: string
  rating: number
  reviewsCount: number
  createdAt: string
  termsAcceptedVersion: string
  termsAcceptedDate: string
}

export interface TermsInfo {
  version: string
  lastUpdated: string
  title: string
  summary: string[]
  fullText: string
}
