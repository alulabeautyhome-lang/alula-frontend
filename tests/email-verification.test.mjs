import test from 'node:test'
import assert from 'node:assert/strict'
import { getEmailVerificationCleanUrl, getEmailVerificationToken } from '../lib/email-verification.ts'

test('reads verification token from URL fragment without persisting it in the URL', () => {
  assert.equal(getEmailVerificationToken('#token=secret-token'), 'secret-token')
  assert.equal(getEmailVerificationToken('#other=value'), null)
  assert.equal(getEmailVerificationCleanUrl('/verify-email', '?source=email'), '/verify-email?source=email')
  assert.equal(getEmailVerificationCleanUrl('/verify-email', ''), '/verify-email')
})
