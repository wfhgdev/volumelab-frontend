import type { ExerciseType, MuscleRole, Workout } from '@/types/catalog'

export type MuscleBreakdownItem = {
  muscleGroupId: number
  name: string
  role: MuscleRole
  weighing: number
}

export type PersonalBestRecord = {
  effectiveWeightKg: string
  reps: number | null
  durationSecond: number | null
  volumeLoad: string
}

export type ExerciseDetailData = {
  workout: Workout
  muscles: MuscleBreakdownItem[]
  averageRate: number
  totalRates: number
  userRate: number
  personalBest: PersonalBestRecord | null
  canRate: boolean
  canDelete: boolean
  exerciseType: ExerciseType
}
