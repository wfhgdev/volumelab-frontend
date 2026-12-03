import type { AppUser } from '@/types/appUser'
import type {
  ExerciseType,
  MuscleGroup,
  MuscleRole,
  MuscleWorkout,
  Workout,
} from '@/types/catalog'
import type { MuscleBreakdownItem, PersonalBestRecord } from '@/types/exerciseDetail'
import type { WorkoutSet } from '@/types/training'

const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  DINAMICO: 'Dinámico',
  ISOMETRICO: 'Isométrico',
}

const MUSCLE_ROLE_LABELS: Record<MuscleRole, string> = {
  PRIMARIO: 'Primario',
  SECUNDARIO: 'Secundario',
  TERCIARIO: 'Terciario',
}

export function parseExerciseId(rawId: string | undefined): number | null {
  if (!rawId || !/^\d+$/.test(rawId)) {
    return null
  }
  const parsed = Number(rawId)
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null
  }
  return parsed
}

export function getExerciseTypeLabel(type: ExerciseType): string {
  return EXERCISE_TYPE_LABELS[type]
}

export function getMuscleRoleLabel(role: MuscleRole): string {
  return MUSCLE_ROLE_LABELS[role]
}

export function mapMuscleBreakdown(
  associations: MuscleWorkout[],
  muscleGroups: MuscleGroup[],
): MuscleBreakdownItem[] {
  const groupNames = new Map<number, string>(
    muscleGroups.map((group) => [group.id, group.name]),
  )

  return [...associations]
    .sort((first, second) => second.weighing - first.weighing)
    .map((association) => ({
      muscleGroupId: association.muscle_group_id,
      name: groupNames.get(association.muscle_group_id) ?? `Grupo #${association.muscle_group_id}`,
      role: association.muscle_role,
      weighing: association.weighing,
    }))
}

export function calculatePersonalBest(
  sets: WorkoutSet[],
  userSessionIds: Set<number>,
  exerciseType: ExerciseType,
): PersonalBestRecord | null {
  let bestSet: WorkoutSet | null = null
  let bestVolume = -1

  for (const workoutSet of sets) {
    if (!workoutSet.completed || !userSessionIds.has(workoutSet.session_id)) {
      continue
    }
    if (workoutSet.effective_weight_kg === null || workoutSet.volume_load === null) {
      continue
    }
    if (exerciseType === 'DINAMICO' && workoutSet.reps === null) {
      continue
    }
    if (exerciseType === 'ISOMETRICO' && workoutSet.duration_second === null) {
      continue
    }

    const volume = Number(workoutSet.volume_load)
    if (!Number.isFinite(volume) || volume <= bestVolume) {
      continue
    }

    bestVolume = volume
    bestSet = workoutSet
  }

  if (!bestSet || bestSet.effective_weight_kg === null || bestSet.volume_load === null) {
    return null
  }

  return {
    effectiveWeightKg: bestSet.effective_weight_kg,
    reps: bestSet.reps,
    durationSecond: bestSet.duration_second,
    volumeLoad: bestSet.volume_load,
  }
}

export function formatWeightKg(rawWeight: string): string {
  const numeric = Number(rawWeight)
  if (!Number.isFinite(numeric)) {
    return rawWeight
  }
  return String(numeric)
}

export function canDeleteExercise(
  workout: Pick<Workout, 'state' | 'created_by'>,
  user: Pick<AppUser, 'id' | 'role'>,
): boolean {
  if (!workout.state) {
    return false
  }
  return user.role === 'ADMIN' || workout.created_by === user.id
}
