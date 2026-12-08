import type { MuscleRole } from '@/types/catalog'
import type {
  CreateExerciseFieldErrors,
  CreateExerciseFieldName,
  CreateExerciseFormValues,
  CreateExerciseSubmission,
  MuscleAssignmentInput,
  WorkoutImageSelection,
} from '@/types/createExercise'

const MAX_NAME_LENGTH = 150
const MAX_DESCRIPTION_LENGTH = 1000

export const MUSCLE_ROLE_WEIGHT_PERCENT: Record<MuscleRole, number> = {
  PRIMARIO: 100,
  SECUNDARIO: 50,
  TERCIARIO: 10,
}

export const MUSCLE_ROLE_OPTIONS: ReadonlyArray<{ value: MuscleRole; label: string }> = [
  { value: 'PRIMARIO', label: 'Primario (100%)' },
  { value: 'SECUNDARIO', label: 'Secundario (50%)' },
  { value: 'TERCIARIO', label: 'Terciario (10%)' },
]

export const INITIAL_CREATE_EXERCISE_VALUES: CreateExerciseFormValues = {
  name: '',
  description: '',
  type: 'DINAMICO',
  is_bodyweight: false,
  allow_positive_ballast: true,
  allow_negative_ballast: false,
  public: false,
  muscles: [],
}

export function getMuscleRoleWeightPercent(role: MuscleRole): number {
  return MUSCLE_ROLE_WEIGHT_PERCENT[role]
}

export function getNextDefaultMuscleRole(muscles: ReadonlyArray<MuscleAssignmentInput>): MuscleRole {
  const hasPrimary = muscles.some((muscle) => muscle.muscle_role === 'PRIMARIO')
  return hasPrimary ? 'SECUNDARIO' : 'PRIMARIO'
}

export function validateCreateExerciseField(
  field: CreateExerciseFieldName,
  values: CreateExerciseFormValues,
): string | undefined {
  switch (field) {
    case 'name': {
      const trimmed = values.name.trim()
      if (!trimmed) {
        return 'El nombre del ejercicio es obligatorio.'
      }
      if (trimmed.length > MAX_NAME_LENGTH) {
        return `El nombre no puede superar ${MAX_NAME_LENGTH} caracteres.`
      }
      return undefined
    }
    case 'description': {
      if (values.description.trim().length > MAX_DESCRIPTION_LENGTH) {
        return `La descripción no puede superar ${MAX_DESCRIPTION_LENGTH} caracteres.`
      }
      return undefined
    }
    case 'muscles': {
      if (values.muscles.length === 0) {
        return 'Selecciona al menos un grupo muscular.'
      }
      const uniqueIds = new Set(values.muscles.map((muscle) => muscle.muscle_group_id))
      if (uniqueIds.size !== values.muscles.length) {
        return 'No puedes repetir el mismo grupo muscular.'
      }
      const hasPrimary = values.muscles.some((muscle) => muscle.muscle_role === 'PRIMARIO')
      if (!hasPrimary) {
        return 'Incluye al menos un grupo muscular primario.'
      }
      return undefined
    }
  }
}

export function validateCreateExerciseForm(
  values: CreateExerciseFormValues,
): CreateExerciseFieldErrors {
  const fields: CreateExerciseFieldName[] = ['name', 'description', 'muscles']
  const errors: CreateExerciseFieldErrors = {}

  for (const field of fields) {
    const message = validateCreateExerciseField(field, values)
    if (message) {
      errors[field] = message
    }
  }

  return errors
}

export function toCreateExerciseSubmission(
  values: CreateExerciseFormValues,
  isPublicLimitReached: boolean,
  images?: WorkoutImageSelection,
): CreateExerciseSubmission {
  const trimmedDescription = values.description.trim()
  const baseSubmission: CreateExerciseSubmission = {
    workout: {
      name: values.name.trim(),
      description: trimmedDescription.length > 0 ? trimmedDescription : null,
      type: values.type,
      is_bodyweight: values.is_bodyweight,
      allow_positive_ballast: values.allow_positive_ballast,
      allow_negative_ballast: values.is_bodyweight ? values.allow_negative_ballast : false,
      public: isPublicLimitReached ? false : values.public,
      state: true,
    },
    muscles: values.muscles.map(({ muscle_group_id, muscle_role }) => ({
      muscle_group_id,
      muscle_role,
    })),
  }

  if (images && (images.imageStart || images.imageEnd)) {
    return {
      ...baseSubmission,
      images,
    }
  }

  return baseSubmission
}
