import type { Workout } from '@/types/catalog'

const ISOMETRIC_LABEL = 'Isométrico'
const BODYWEIGHT_LABEL = 'Peso corporal'
const DYNAMIC_LABEL = 'Dinámico'

export function formatExerciseCategory(
  exercise: Pick<Workout, 'type' | 'is_bodyweight'>,
): string {
  if (exercise.type === 'ISOMETRICO') {
    return ISOMETRIC_LABEL
  }
  if (exercise.is_bodyweight) {
    return BODYWEIGHT_LABEL
  }
  return DYNAMIC_LABEL
}

export function formatRatingValue(avgRate: number): string {
  if (!Number.isFinite(avgRate)) {
    return '0.0'
  }
  return avgRate.toFixed(1)
}
