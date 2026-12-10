import type { Workout } from '@/types/catalog'
import type { EditableSetRow, SessionExerciseGroup } from '@/types/activeSession'
import type { WeightHistory } from '@/types/tracking'
import type { WorkoutSet } from '@/types/training'

const DECIMAL_INPUT_PATTERN = /^-?\d+(?:[.,]\d{1,2})?$/
const INTEGER_INPUT_PATTERN = /^\d+$/
const MAX_WEIGHT_ABS = 9999.99
const DEFAULT_RIR_INPUT = '0'
const MAX_RIR = 10

let draftCounter = 0

function generateDraftKey(): string {
  draftCounter += 1
  return `draft-${draftCounter}`
}

export function getLocalTodayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatSessionDateEs(isoDate: string): string {
  const parts = isoDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) {
    return isoDate
  }
  const [year, month, day] = parts
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

function formatDecimalValue(raw: string | null): string {
  if (raw === null || raw.trim() === '') {
    return ''
  }
  const numeric = Number(raw)
  if (!Number.isFinite(numeric)) {
    return raw
  }
  return String(numeric)
}

function formatIntegerValue(raw: number | null): string {
  if (raw === null) {
    return ''
  }
  return String(raw)
}

export function getLatestBodyweightKg(records: ReadonlyArray<WeightHistory>): number | null {
  if (records.length === 0) {
    return null
  }
  const sorted = [...records].sort((first, second) => {
    const timeDiff =
      new Date(second.created_at).getTime() - new Date(first.created_at).getTime()
    if (timeDiff !== 0) {
      return timeDiff
    }
    return second.id - first.id
  })

  for (const record of sorted) {
    const numeric = Number(record.weight_kg)
    if (Number.isFinite(numeric) && numeric > 0) {
      return Number(numeric.toFixed(2))
    }
  }
  return null
}

export function createDraftSetRow(
  exerciseId: number,
  exerciseOrder: number,
  setNumber: number,
  previousWeightInput = '',
): EditableSetRow {
  return {
    localKey: generateDraftKey(),
    id: null,
    exerciseId,
    exerciseOrder,
    setNumber,
    weightInput: previousWeightInput,
    metricInput: '',
    rirInput: DEFAULT_RIR_INPUT,
    completed: false,
    isSaving: false,
    isDirty: false,
    error: null,
  }
}

export function groupSetsByExercise(
  sets: ReadonlyArray<WorkoutSet>,
  workoutsById: Map<number, Workout>,
): SessionExerciseGroup[] {
  const groupsMap = new Map<number, { exerciseOrder: number; workout: Workout; sets: WorkoutSet[] }>()

  for (const workoutSet of sets) {
    const workout = workoutsById.get(workoutSet.exercise_id)
    if (!workout) {
      continue
    }
    const existing = groupsMap.get(workoutSet.exercise_id)
    if (existing) {
      existing.sets.push(workoutSet)
      if (workoutSet.exercise_order < existing.exerciseOrder) {
        existing.exerciseOrder = workoutSet.exercise_order
      }
    } else {
      groupsMap.set(workoutSet.exercise_id, {
        exerciseOrder: workoutSet.exercise_order,
        workout,
        sets: [workoutSet],
      })
    }
  }

  return Array.from(groupsMap.entries())
    .sort(([, first], [, second]) => first.exerciseOrder - second.exerciseOrder)
    .map(([exerciseId, group]) => ({
      exerciseId,
      exerciseOrder: group.exerciseOrder,
      workout: group.workout,
      sets: [...group.sets]
        .sort((first, second) => first.set_number - second.set_number)
        .map((workoutSet) => ({
          localKey: `set-${workoutSet.id}`,
          id: workoutSet.id,
          exerciseId: workoutSet.exercise_id,
          exerciseOrder: workoutSet.exercise_order,
          setNumber: workoutSet.set_number,
          weightInput: formatDecimalValue(workoutSet.added_weight_kg),
          metricInput:
            group.workout.type === 'ISOMETRICO'
              ? formatIntegerValue(workoutSet.duration_second)
              : formatIntegerValue(workoutSet.reps),
          rirInput: formatIntegerValue(workoutSet.rir),
          completed: workoutSet.completed,
          isSaving: false,
          isDirty: false,
          error: null,
        })),
    }))
}

function getNextExerciseOrder(groups: ReadonlyArray<SessionExerciseGroup>): number {
  let maxOrder = 0
  for (const group of groups) {
    if (group.exerciseOrder > maxOrder) {
      maxOrder = group.exerciseOrder
    }
  }
  return maxOrder + 1
}

export function appendExerciseDraftGroup(
  groups: ReadonlyArray<SessionExerciseGroup>,
  workout: Workout,
): SessionExerciseGroup[] {
  if (groups.some((group) => group.exerciseId === workout.id)) {
    return [...groups]
  }
  const nextOrder = getNextExerciseOrder(groups)
  return [
    ...groups,
    {
      exerciseId: workout.id,
      exerciseOrder: nextOrder,
      workout,
      sets: [createDraftSetRow(workout.id, nextOrder, 1)],
    },
  ]
}

type NextSetPosition = {
  exerciseOrder: number
  setNumber: number
  isAdditionalSet: boolean
}

export function resolveNextSetPosition(
  sets: ReadonlyArray<Pick<WorkoutSet, 'exercise_id' | 'exercise_order' | 'set_number'>>,
  exerciseId: number,
): NextSetPosition {
  let maxOrder = 0
  let existingOrder: number | null = null
  let maxSetNumber = 0

  for (const workoutSet of sets) {
    if (workoutSet.exercise_order > maxOrder) {
      maxOrder = workoutSet.exercise_order
    }
    if (workoutSet.exercise_id !== exerciseId) {
      continue
    }
    if (existingOrder === null || workoutSet.exercise_order < existingOrder) {
      existingOrder = workoutSet.exercise_order
    }
    if (workoutSet.set_number > maxSetNumber) {
      maxSetNumber = workoutSet.set_number
    }
  }

  if (existingOrder !== null) {
    return {
      exerciseOrder: existingOrder,
      setNumber: maxSetNumber + 1,
      isAdditionalSet: true,
    }
  }

  return {
    exerciseOrder: maxOrder + 1,
    setNumber: 1,
    isAdditionalSet: false,
  }
}

export type ValidatedSetPayload = {
  added_weight_kg: number
  reps: number | null
  duration_second: number | null
  rir: number | null
}

type SetValidationResult =
  | { isValid: true; error: null; payload: ValidatedSetPayload }
  | { isValid: false; error: string; payload: null }

function parseDecimalInput(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed || !DECIMAL_INPUT_PATTERN.test(trimmed)) {
    return null
  }
  const numeric = Number(trimmed.replace(',', '.'))
  if (!Number.isFinite(numeric) || Math.abs(numeric) > MAX_WEIGHT_ABS) {
    return null
  }
  return Number(numeric.toFixed(2))
}

function parseNonNegativeInt(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed || !INTEGER_INPUT_PATTERN.test(trimmed)) {
    return null
  }
  const numeric = Number(trimmed)
  if (!Number.isSafeInteger(numeric)) {
    return null
  }
  return numeric
}

function parseRirInput(raw: string): number | null {
  const numeric = parseNonNegativeInt(raw)
  if (numeric === null || numeric > MAX_RIR) {
    return null
  }
  return numeric
}

export function validateSetRow(row: EditableSetRow, workout: Workout): SetValidationResult {
  const weight = parseDecimalInput(row.weightInput)
  if (weight === null) {
    return {
      isValid: false,
      error: workout.is_bodyweight
        ? 'Introduce un lastre válido en kg (puede ser 0).'
        : 'Introduce un peso válido mayor que 0 kg.',
      payload: null,
    }
  }

  if (!workout.is_bodyweight && weight <= 0) {
    return {
      isValid: false,
      error: 'El peso debe ser mayor que 0 kg.',
      payload: null,
    }
  }

  if (workout.is_bodyweight) {
    if (weight > 0 && !workout.allow_positive_ballast) {
      return {
        isValid: false,
        error: 'Este ejercicio no permite lastre positivo.',
        payload: null,
      }
    }
    if (weight < 0 && !workout.allow_negative_ballast) {
      return {
        isValid: false,
        error: 'Este ejercicio no permite asistencia o lastre negativo.',
        payload: null,
      }
    }
  }

  const metric = parseNonNegativeInt(row.metricInput)
  if (metric === null || metric < 1) {
    return {
      isValid: false,
      error:
        workout.type === 'ISOMETRICO'
          ? 'Introduce una duración de al menos 1 segundo.'
          : 'Introduce al menos 1 repetición.',
      payload: null,
    }
  }

  const trimmedRir = row.rirInput.trim()
  let rir: number | null = null
  if (trimmedRir.length === 0) {
    if (workout.type === 'DINAMICO') {
      return {
        isValid: false,
        error: 'Introduce un RIR válido entre 0 y 10.',
        payload: null,
      }
    }
  } else {
    const parsedRir = parseRirInput(trimmedRir)
    if (parsedRir === null) {
      return {
        isValid: false,
        error: 'Introduce un RIR válido entre 0 y 10.',
        payload: null,
      }
    }
    rir = parsedRir
  }

  return {
    isValid: true,
    error: null,
    payload: {
      added_weight_kg: weight,
      reps: workout.type === 'DINAMICO' ? metric : null,
      duration_second: workout.type === 'ISOMETRICO' ? metric : null,
      rir,
    },
  }
}
