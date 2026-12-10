import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { EditableSetRow, SessionExerciseGroup } from '../src/types/activeSession.ts'
import type { Workout } from '../src/types/catalog.ts'
import { createDraftSetRow } from '../src/utils/activeSession.ts'
import {
  countSavableRows,
  formatSaveAllNotice,
  formatSaveSessionNotice,
  hasObservationChanged,
  isRowSavable,
  normalizeSessionObservation,
} from '../src/utils/saveSessionSets.ts'

const sampleWorkout: Workout = {
  id: 1,
  name: 'Press banca',
  description: null,
  type: 'DINAMICO',
  is_bodyweight: false,
  allow_positive_ballast: false,
  allow_negative_ballast: false,
  public: true,
  state: true,
  created_by: 1,
}

test('isRowSavable detects uncompleted drafts with input and dirty saved sets', () => {
  const emptyDraft = createDraftSetRow(1, 1, 1)
  assert.equal(isRowSavable(emptyDraft), false)

  const partialDraft: EditableSetRow = { ...emptyDraft, weightInput: '80' }
  assert.equal(isRowSavable(partialDraft), true)

  const cleanSaved: EditableSetRow = {
    ...emptyDraft,
    id: 10,
    weightInput: '80',
    metricInput: '8',
    isDirty: false,
  }
  assert.equal(isRowSavable(cleanSaved), false)

  const dirtySaved: EditableSetRow = { ...cleanSaved, isDirty: true, metricInput: '10' }
  assert.equal(isRowSavable(dirtySaved), true)

  const completedDirty: EditableSetRow = { ...dirtySaved, completed: true }
  assert.equal(isRowSavable(completedDirty), false)
})

test('countSavableRows counts across exercise groups', () => {
  const groups: SessionExerciseGroup[] = [
    {
      exerciseId: 1,
      exerciseOrder: 1,
      workout: sampleWorkout,
      sets: [
        { ...createDraftSetRow(1, 1, 1), weightInput: '60', metricInput: '10' },
        { ...createDraftSetRow(1, 1, 2), id: 22, weightInput: '60', metricInput: '10', isDirty: false },
        { ...createDraftSetRow(1, 1, 3), id: 23, weightInput: '62.5', metricInput: '8', isDirty: true },
      ],
    },
  ]

  assert.equal(countSavableRows(groups), 2)
})

test('formatSaveAllNotice formats full, partial, and zero-saved messages', () => {
  assert.equal(formatSaveAllNotice(0, 0), null)
  assert.equal(formatSaveAllNotice(1, 0), '1 serie guardada')
  assert.equal(formatSaveAllNotice(3, 0), '3 series guardadas')
  assert.equal(formatSaveAllNotice(2, 1), '2 series guardadas · 1 fila incompleta sin guardar')
  assert.equal(
    formatSaveAllNotice(0, 2),
    'No se pudo guardar ninguna serie. Revisa las filas marcadas.',
  )
})

test('observation helpers normalize whitespace, detect edits, and format combined notices', () => {
  assert.equal(normalizeSessionObservation('   '), null)
  assert.equal(normalizeSessionObservation('  Buen ritmo  '), 'Buen ritmo')

  assert.equal(hasObservationChanged('   ', null), false)
  assert.equal(hasObservationChanged('Buen ritmo', 'Buen ritmo'), false)
  assert.equal(hasObservationChanged('Buen ritmo', null), true)
  assert.equal(hasObservationChanged('', 'Buen ritmo'), true)

  assert.equal(formatSaveSessionNotice(0, 0, true), 'Comentarios guardados')
  assert.equal(formatSaveSessionNotice(1, 0, true), '1 serie y comentarios guardados')
  assert.equal(formatSaveSessionNotice(2, 0, true), '2 series y comentarios guardados')
  assert.equal(
    formatSaveSessionNotice(0, 1, true),
    'Comentarios guardados · 1 fila incompleta sin guardar',
  )
  assert.equal(
    formatSaveSessionNotice(2, 1, true),
    '2 series y comentarios guardados · 1 fila incompleta sin guardar',
  )
  assert.equal(formatSaveSessionNotice(2, 0, false), '2 series guardadas')
})
