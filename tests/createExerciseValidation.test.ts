import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  getMuscleRoleWeightPercent,
  getNextDefaultMuscleRole,
  INITIAL_CREATE_EXERCISE_VALUES,
  toCreateExerciseSubmission,
  validateCreateExerciseForm,
} from '../src/utils/createExerciseValidation.ts'

test('muscle role weight percentages match backend automatic weights', () => {
  assert.equal(getMuscleRoleWeightPercent('PRIMARIO'), 100)
  assert.equal(getMuscleRoleWeightPercent('SECUNDARIO'), 50)
  assert.equal(getMuscleRoleWeightPercent('TERCIARIO'), 10)
})

test('default values configure dynamic weighted private exercise', () => {
  assert.equal(INITIAL_CREATE_EXERCISE_VALUES.type, 'DINAMICO')
  assert.equal(INITIAL_CREATE_EXERCISE_VALUES.is_bodyweight, false)
  assert.equal(INITIAL_CREATE_EXERCISE_VALUES.allow_positive_ballast, true)
  assert.equal(INITIAL_CREATE_EXERCISE_VALUES.allow_negative_ballast, false)
  assert.equal(INITIAL_CREATE_EXERCISE_VALUES.public, false)
  assert.deepEqual(INITIAL_CREATE_EXERCISE_VALUES.muscles, [])
})

test('default next role assigns primary first and secondary afterwards', () => {
  assert.equal(getNextDefaultMuscleRole([]), 'PRIMARIO')
  assert.equal(
    getNextDefaultMuscleRole([{ muscle_group_id: 1, muscle_role: 'PRIMARIO' }]),
    'SECUNDARIO',
  )
})

test('validation requires name and at least one primary muscle while allowing multiple primaries', () => {
  const emptyErrors = validateCreateExerciseForm(INITIAL_CREATE_EXERCISE_VALUES)
  assert.ok(emptyErrors.name)
  assert.ok(emptyErrors.muscles)

  const onlySecondaryErrors = validateCreateExerciseForm({
    ...INITIAL_CREATE_EXERCISE_VALUES,
    name: 'Dominadas',
    muscles: [{ muscle_group_id: 1, muscle_role: 'SECUNDARIO' }],
  })
  assert.equal(onlySecondaryErrors.name, undefined)
  assert.ok(onlySecondaryErrors.muscles)

  const multiplePrimariesErrors = validateCreateExerciseForm({
    ...INITIAL_CREATE_EXERCISE_VALUES,
    name: 'Fondos en paralelas',
    muscles: [
      { muscle_group_id: 1, muscle_role: 'PRIMARIO' },
      { muscle_group_id: 2, muscle_role: 'PRIMARIO' },
      { muscle_group_id: 3, muscle_role: 'TERCIARIO' },
    ],
  })
  assert.deepEqual(multiplePrimariesErrors, {})
})

test('submission omits weighing, enforces negative ballast only on bodyweight, and blocks public at quota limit', () => {
  const submission = toCreateExerciseSubmission(
    {
      name: '  Press de banca  ',
      description: '   ',
      type: 'DINAMICO',
      is_bodyweight: false,
      allow_positive_ballast: true,
      allow_negative_ballast: true,
      public: true,
      muscles: [
        { muscle_group_id: 4, muscle_role: 'PRIMARIO' },
        { muscle_group_id: 7, muscle_role: 'TERCIARIO' },
      ],
    },
    true,
  )

  assert.deepEqual(submission.workout, {
    name: 'Press de banca',
    description: null,
    type: 'DINAMICO',
    is_bodyweight: false,
    allow_positive_ballast: true,
    allow_negative_ballast: false,
    public: false,
    state: true,
  })
  assert.deepEqual(Object.keys(submission.workout).sort(), [
    'allow_negative_ballast',
    'allow_positive_ballast',
    'description',
    'is_bodyweight',
    'name',
    'public',
    'state',
    'type',
  ])
  assert.deepEqual(submission.muscles, [
    { muscle_group_id: 4, muscle_role: 'PRIMARIO' },
    { muscle_group_id: 7, muscle_role: 'TERCIARIO' },
  ])
  for (const muscle of submission.muscles) {
    assert.equal('weighing' in muscle, false)
  }
})
