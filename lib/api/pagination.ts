export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface PaginatedData<T> {
  data: T[]
  meta: PaginationMeta
}

export interface ItemsPaginatedData<T> {
  items: T[]
  meta: PaginationMeta
}

export interface PaginationParams {
  page?: number
  limit?: number
}

export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 50

export function normalizePaginationParams(params: PaginationParams = {}): Required<PaginationParams> {
  const page = Number.isFinite(params.page) ? Math.max(1, Math.floor(params.page!)) : 1
  const limit = Number.isFinite(params.limit) ? Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(params.limit!))) : DEFAULT_PAGE_SIZE
  return { page, limit }
}

export function canRequestNextPage(meta: PaginationMeta): boolean {
  return meta.hasNextPage && meta.page * meta.limit <= 100_000
}

export function readPaginatedData<T>(response: PaginatedData<T>): T[] {
  return response.data
}

export function readItems<T>(response: ItemsPaginatedData<T>): T[] {
  return response.items
}

export function readBookings<T>(response: { bookings: T[]; meta: PaginationMeta }): T[] {
  return response.bookings
}

export function readAcceptances<T>(response: { acceptances: T[]; meta: PaginationMeta }): T[] {
  return response.acceptances
}
