import test from 'node:test'
import assert from 'node:assert/strict'
import {
  canRequestNextPage,
  normalizePaginationParams,
  readAcceptances,
  readBookings,
  readItems,
  readPaginatedData,
} from '../lib/api/pagination.ts'

const meta = { page: 1, limit: 20, total: 41, totalPages: 3, hasNextPage: true, hasPreviousPage: false }

test('pagination params default to page 1 and limit 20 and respect page size bounds', () => {
  assert.deepEqual(normalizePaginationParams(), { page: 1, limit: 20 })
  assert.deepEqual(normalizePaginationParams({ page: 0, limit: 90 }), { page: 1, limit: 50 })
  assert.deepEqual(normalizePaginationParams({ page: 2.8, limit: -3 }), { page: 2, limit: 1 })
})

test('reads each supported paginated response collection from its contract field', () => {
  const records = [{ id: 'one' }]
  assert.deepEqual(readPaginatedData({ data: records, meta }), records)
  assert.deepEqual(readItems({ items: records, meta }), records)
  assert.deepEqual(readBookings({ bookings: records, meta }), records)
  assert.deepEqual(readAcceptances({ acceptances: records, meta }), records)
  assert.deepEqual(readPaginatedData({ data: [], meta: { ...meta, total: 0, totalPages: 0, hasNextPage: false } }), [])
  assert.deepEqual(readItems({ items: [], meta: { ...meta, total: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false } }), [])
  assert.deepEqual(readBookings({ bookings: [], meta: { ...meta, total: 0, totalPages: 0, hasNextPage: false } }), [])
  assert.deepEqual(readAcceptances({ acceptances: [], meta: { ...meta, total: 0, totalPages: 0, hasNextPage: false } }), [])
})

test('allows next page only when backend reports one and its offset is supported', () => {
  assert.equal(canRequestNextPage(meta), true)
  assert.equal(canRequestNextPage({ ...meta, hasNextPage: false }), false)
  assert.equal(canRequestNextPage({ ...meta, page: 3, hasNextPage: false, hasPreviousPage: true }), false)
  assert.equal(canRequestNextPage({ ...meta, page: 5001 }), false)
})
