import type { PaginatedData } from '@/lib/api/pagination'

export interface AdminCustomer {
  id: string
  name: string
  email: string
  phone: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface AdminCustomerDetails extends AdminCustomer {
  bookingSummary: {
    total: number
    latest: {
      id: string
      status: string
      date: string
      createdAt: string
    } | null
  }
  reviewsGiven: number
}

export type AdminCustomersResponse = PaginatedData<AdminCustomer>
