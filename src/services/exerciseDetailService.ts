import type { ExerciseDetailData } from '@/types/exerciseDetail'
import { calculatePersonalBest, canDeleteExercise, mapMuscleBreakdown } from '@/utils/exerciseDetail'
import { canManageWorkoutImages } from '@/utils/workoutImages'
import { getCurrentUser } from './authService'
import { listMuscleGroups } from './muscleGroupService'
import { listMuscleWorkouts } from './muscleWorkoutService'
import { collectPages } from './pagination'
import { getOptionalUserWorkoutRate, getWorkoutScore } from './workoutRateService'
import { getWorkout } from './workoutService'
import { listOwnSessionIds } from './workoutSessionService'
import { listWorkoutSets } from './workoutSetService'

async function loadUserContext(exerciseId: number, signal: AbortSignal) {
  const user = await getCurrentUser({ signal })
  const [rating, sessionIds] = await Promise.all([
    getOptionalUserWorkoutRate(exerciseId, user.id, { signal }),
    listOwnSessionIds(user.id, { signal }),
  ])
  return { user, rating: rating?.rate ?? 0, sessionIds }
}

export async function loadExerciseDetail(exerciseId: number, signal: AbortSignal): Promise<ExerciseDetailData> {
  const [workout, associations, muscleGroups, score, sets, context] = await Promise.all([
    getWorkout(exerciseId, { signal }),
    collectPages((page, options) => listMuscleWorkouts({ ...page, workout_id: exerciseId }, options), signal),
    collectPages(listMuscleGroups, signal),
    getWorkoutScore(exerciseId, { signal }),
    collectPages((page, options) => listWorkoutSets({ ...page, exercise_id: exerciseId }, options), signal),
    loadUserContext(exerciseId, signal),
  ])
  return {
    workout,
    muscles: mapMuscleBreakdown(associations, muscleGroups),
    averageRate: score.avg_rate,
    totalRates: score.total_rates,
    userRate: context.rating,
    personalBest: calculatePersonalBest(sets, context.sessionIds, workout.type),
    canRate: workout.public && workout.state,
    canDelete: canDeleteExercise(workout, context.user),
    canManageImages: canManageWorkoutImages(workout, context.user),
    exerciseType: workout.type,
  }
}
