import type { Workout } from '@/types/catalog'
import type { WorkoutSession } from '@/types/training'

export type SessionVisibility = 'private' | 'public'

export type ActiveSessionLocationState = {
  fromApp?: boolean
  exerciseId?: number
  sessionId?: number
}

export type SessionSubtitleInfo = {
  weekOrder: number
  mesocycleName: string
}

export type SetEditableField = 'weightInput' | 'metricInput' | 'rirInput'

export type EditableSetRow = {
  localKey: string
  id: number | null
  exerciseId: number
  exerciseOrder: number
  setNumber: number
  weightInput: string
  metricInput: string
  rirInput: string
  completed: boolean
  isSaving: boolean
  isDirty: boolean
  error: string | null
}

export type SessionExerciseGroup = {
  exerciseId: number
  exerciseOrder: number
  workout: Workout
  sets: EditableSetRow[]
}

export type ActiveSessionViewData = {
  viewerId: number
  session: WorkoutSession
  subtitleInfo: SessionSubtitleInfo | null
  groups: SessionExerciseGroup[]
  observationDraft: string
}
