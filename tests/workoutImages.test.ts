import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildWorkoutImageFormData,
  canManageWorkoutImages,
  getWorkoutImageSlotLabel,
  hasPendingWorkoutImages,
  MAX_WORKOUT_IMAGE_SIZE_BYTES,
  removePendingWorkoutImageSlot,
  validateWorkoutImageFile,
} from '../src/utils/workoutImages.ts'
import {
  INITIAL_CREATE_EXERCISE_VALUES,
  toCreateExerciseSubmission,
} from '../src/utils/createExerciseValidation.ts'

test('validateWorkoutImageFile accepts JPEG, PNG and WebP up to 5 MB', () => {
  assert.equal(validateWorkoutImageFile({ type: 'image/jpeg', size: 1024 }), null)
  assert.equal(validateWorkoutImageFile({ type: 'image/png', size: MAX_WORKOUT_IMAGE_SIZE_BYTES }), null)
  assert.equal(validateWorkoutImageFile({ type: 'image/webp', size: 500_000 }), null)
})

test('validateWorkoutImageFile rejects empty, unsupported or oversized files', () => {
  assert.ok(validateWorkoutImageFile({ type: 'image/jpeg', size: 0 }))
  assert.ok(validateWorkoutImageFile({ type: 'image/gif', size: 1024 }))
  assert.ok(validateWorkoutImageFile({ type: 'application/pdf', size: 1024 }))
  assert.ok(
    validateWorkoutImageFile({
      type: 'image/png',
      size: MAX_WORKOUT_IMAGE_SIZE_BYTES + 1,
    }),
  )
})

test('canManageWorkoutImages grants access only to admins or exercise creator', () => {
  assert.equal(
    canManageWorkoutImages({ created_by: null }, { id: 1, role: 'ADMIN' }),
    true,
  )
  assert.equal(
    canManageWorkoutImages({ created_by: 9 }, { id: 9, role: 'CLIENTE' }),
    true,
  )
  assert.equal(
    canManageWorkoutImages({ created_by: 9 }, { id: 10, role: 'CLIENTE' }),
    false,
  )
  assert.equal(
    canManageWorkoutImages({ created_by: null }, { id: 10, role: 'CLIENTE' }),
    false,
  )
})

test('getWorkoutImageSlotLabel returns Spanish labels for start and end slots', () => {
  assert.equal(getWorkoutImageSlotLabel('start'), 'Posición inicial')
  assert.equal(getWorkoutImageSlotLabel('end'), 'Posición final')
})

test('buildWorkoutImageFormData appends only provided image files', () => {
  const startFile = new File(['start'], 'start.webp', { type: 'image/webp' })
  const endFile = new File(['end'], 'end.png', { type: 'image/png' })

  const startOnly = buildWorkoutImageFormData({ imageStart: startFile, imageEnd: null })
  assert.equal(startOnly.get('image_start'), startFile)
  assert.equal(startOnly.get('image_end'), null)

  const both = buildWorkoutImageFormData({ imageStart: startFile, imageEnd: endFile })
  assert.equal(both.get('image_start'), startFile)
  assert.equal(both.get('image_end'), endFile)
})

test('toCreateExerciseSubmission attaches images only when at least one file is selected', () => {
  const values = {
    ...INITIAL_CREATE_EXERCISE_VALUES,
    name: 'Curl de bíceps',
    muscles: [{ muscle_group_id: 2, muscle_role: 'PRIMARIO' as const }],
  }

  const withoutImages = toCreateExerciseSubmission(values, false, {
    imageStart: null,
    imageEnd: null,
  })
  assert.equal(withoutImages.images, undefined)

  const startFile = new File(['img'], 'curl.jpg', { type: 'image/jpeg' })
  const withImage = toCreateExerciseSubmission(values, false, {
    imageStart: startFile,
    imageEnd: null,
  })
  assert.equal(withImage.images?.imageStart, startFile)
  assert.equal(withImage.images?.imageEnd, null)
})

test('hasPendingWorkoutImages and removePendingWorkoutImageSlot track remaining retry files', () => {
  const startFile = new File(['start'], 'start.webp', { type: 'image/webp' })
  const endFile = new File(['end'], 'end.webp', { type: 'image/webp' })

  assert.equal(hasPendingWorkoutImages(null), false)
  assert.equal(hasPendingWorkoutImages({ imageStart: null, imageEnd: null }), false)
  assert.equal(hasPendingWorkoutImages({ imageStart: startFile, imageEnd: null }), true)

  const afterStart = removePendingWorkoutImageSlot(
    { imageStart: startFile, imageEnd: endFile },
    'start',
  )
  assert.deepEqual(afterStart, { imageStart: null, imageEnd: endFile })

  const afterBoth = removePendingWorkoutImageSlot(afterStart, 'end')
  assert.equal(afterBoth, null)
})
