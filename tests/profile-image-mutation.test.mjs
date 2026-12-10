import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getProfileImageErrorMessage,
  runProfileImageMutation,
} from '../lib/profile-image-mutation.ts'
import { getErrorMessage } from '../lib/utils.ts'

function deferred() {
  let resolve
  let reject
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

test('upload and deletion apply their confirmed response after showing loading', async () => {
  for (const result of [{ profileImage: 'saved-image' }, { profileImage: null }]) {
    const inProgress = { current: false }
    const loading = []
    const applied = []
    const errors = []
    const operation = deferred()

    const mutation = runProfileImageMutation(
      inProgress,
      value => loading.push(value),
      () => operation.promise,
      updated => applied.push(updated),
      error => errors.push(error),
    )

    assert.deepEqual(loading, [true])
    assert.deepEqual(applied, [])
    operation.resolve(result)
    await mutation

    assert.deepEqual(applied, [result])
    assert.deepEqual(errors, [])
    assert.deepEqual(loading, [true, false])
    assert.equal(inProgress.current, false)
  }
})

test('a concurrent profile image mutation is ignored while one is pending', async () => {
  const inProgress = { current: false }
  const loading = []
  const operation = deferred()
  let requestCount = 0

  const first = runProfileImageMutation(
    inProgress,
    value => loading.push(value),
    () => {
      requestCount += 1
      return operation.promise
    },
    () => {},
    () => {},
  )

  await runProfileImageMutation(
    inProgress,
    value => loading.push(value),
    async () => {
      requestCount += 1
    },
    () => {},
    () => {},
  )

  assert.equal(requestCount, 1)
  assert.deepEqual(loading, [true])
  operation.resolve(undefined)
  await first
  assert.deepEqual(loading, [true, false])
})

test('upload and deletion HTTP or network failures preserve the current image and never call success', async () => {
  for (const { action, error } of [
    { action: 'upload', error: { message: 'نوع الملف غير مسموح به', status: 400 } },
    { action: 'upload', error: new TypeError('Failed to fetch') },
    { action: 'delete', error: { message: 'تعذر حذف الصورة', status: 500 } },
    { action: 'delete', error: new TypeError('Failed to fetch') },
  ]) {
    const inProgress = { current: false }
    const currentImage = { value: 'existing-image' }
    const errors = []
    let successCount = 0

    await runProfileImageMutation(
      inProgress,
      () => {},
      async () => { throw error },
      result => {
        successCount += 1
        currentImage.value = result.profileImage
      },
      caught => errors.push(caught),
    )

    assert.equal(successCount, 0)
    assert.equal(currentImage.value, 'existing-image')
    assert.deepEqual(errors, [error], `${action} should report its failure`)
    assert.equal(inProgress.current, false)
  }
})

test('profile image errors are shown in Arabic without exposing generic network details', () => {
  assert.equal(
    getProfileImageErrorMessage(
      { message: 'File too large', status: 413 },
      'تعذر رفع الصورة',
      getErrorMessage,
    ),
    'حجم الصورة كبير جدًا. اختاري صورة أصغر.',
  )
  assert.equal(
    getProfileImageErrorMessage(
      { message: 'نوع الملف غير مسموح به', status: 400 },
      'تعذر رفع الصورة',
      getErrorMessage,
    ),
    'نوع الملف غير مسموح به',
  )
  assert.equal(
    getProfileImageErrorMessage(
      new TypeError('Failed to fetch'),
      'تعذر رفع الصورة',
      getErrorMessage,
    ),
    'تعذر رفع الصورة',
  )
})
