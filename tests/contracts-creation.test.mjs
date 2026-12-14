import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildCreateContractFormData,
  formatInclusiveContractEndDate,
  isValidContractDate,
} from '../lib/api/services/contracts/contract-dates.ts'

test('accepts valid date-only calendar values and rejects empty, invalid, and timestamp values', () => {
  assert.equal(isValidContractDate('2027-04-15'), true)
  assert.equal(isValidContractDate('2028-02-29'), true)
  assert.equal(isValidContractDate('2027-02-29'), false)
  assert.equal(isValidContractDate('2027-04-31'), false)
  assert.equal(isValidContractDate(''), false)
  assert.equal(isValidContractDate('2027-04-15T00:00:00.000Z'), false)
})

test('rejects missing, invalid, and reversed dates before constructing the API form data', () => {
  const file = new File(['pdf'], 'contract.pdf', { type: 'application/pdf' })
  assert.throws(() => buildCreateContractFormData('Test', '', '2027-04-15', file), /تاريخ بداية العقد غير صالح/)
  assert.throws(() => buildCreateContractFormData('Test', '2027-04-15', '', file), /تاريخ نهاية العقد غير صالح/)
  assert.throws(() => buildCreateContractFormData('Test', '2027-04-15', '2027-02-29', file), /تاريخ نهاية العقد غير صالح/)
  assert.throws(() => buildCreateContractFormData('Test', '2027-04-15', '2027-04-14', file), /لا يسبق تاريخ البداية/)
})

test('keeps selected date-only values unchanged and formats the backend exclusive boundary as the inclusive date', () => {
  const selectedStart = '2027-04-15'
  const selectedEndInclusive = '2027-12-31'
  const file = new File(['pdf'], 'contract.pdf', { type: 'application/pdf' })
  const submitted = buildCreateContractFormData('Test contract', selectedStart, selectedEndInclusive, file)

  assert.equal(submitted.get('startDate'), selectedStart)
  assert.equal(submitted.get('endDate'), selectedEndInclusive)
  assert.equal(submitted.get('file').name, 'contract.pdf')

  // Prisma DateTime is serialized as an ISO timestamp at the next Riyadh midnight.
  const refetchedEndBoundary = '2027-12-31T21:00:00.000Z'
  assert.equal(formatInclusiveContractEndDate(refetchedEndBoundary), selectedEndInclusive)
})
