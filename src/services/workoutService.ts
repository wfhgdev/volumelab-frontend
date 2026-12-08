import type {
  Workout,
  WorkoutCreate,
  WorkoutImageSlot,
  WorkoutListParams,
  WorkoutUpdate,
} from '@/types/catalog'
import type { CreateExerciseResult, CreateExerciseSubmission } from '@/types/createExercise'
import { buildWorkoutImageFormData } from '@/utils/workoutImages'
import api from './api'
import { createMuscleWorkout } from './muscleWorkoutService'
import { createCrudService, runRequest, ServiceError } from './serviceHelper'

const IMAGE_UPLOAD_TIMEOUT_MS = 30000
const IMAGE_UPLOAD_WARNING_MESSAGE =
  'El ejercicio se creó, pero no se pudieron subir las imágenes. Puedes reintentar la subida ahora o subirlas más adelante desde esta ficha.'

const workoutCrud = createCrudService<Workout, WorkoutCreate, WorkoutUpdate, WorkoutListParams>(
  '/workouts',
  {
    list: 'No se pudieron obtener los ejercicios.',
    get: 'No se pudo obtener el ejercicio.',
    create: 'No se pudo crear el ejercicio.',
    update: 'No se pudo actualizar el ejercicio.',
    remove: 'No se pudo eliminar el ejercicio.',
  },
)

export const listWorkouts = workoutCrud.list
export const getWorkout = workoutCrud.getById
export const createWorkout = workoutCrud.create
export const updateWorkout = workoutCrud.update
export const deleteWorkout = workoutCrud.remove

export function uploadWorkoutImages(
  workoutId: number,
  files: { imageStart?: File | null; imageEnd?: File | null },
): Promise<Workout> {
  const formData = buildWorkoutImageFormData(files)
  return runRequest<Workout>(
    () =>
      api.post<Workout>(`/workouts/${workoutId}/images`, formData, {
        timeout: IMAGE_UPLOAD_TIMEOUT_MS,
      }),
    'No se pudieron subir las imágenes del ejercicio.',
  )
}

export function deleteWorkoutImage(
  workoutId: number,
  slot: WorkoutImageSlot,
): Promise<Workout> {
  return runRequest<Workout>(
    () => api.delete<Workout>(`/workouts/${workoutId}/images/${slot}`),
    'No se pudo eliminar la imagen del ejercicio.',
  )
}

export async function createWorkoutWithMuscles(
  submission: CreateExerciseSubmission,
): Promise<CreateExerciseResult> {
  const createdWorkout = await createWorkout(submission.workout)

  try {
    await Promise.all(
      submission.muscles.map((muscle) =>
        createMuscleWorkout({
          workout_id: createdWorkout.id,
          muscle_group_id: muscle.muscle_group_id,
          muscle_role: muscle.muscle_role,
        }),
      ),
    )
  } catch (muscleError) {
    try {
      await deleteWorkout(createdWorkout.id)
    } catch {
      throw new ServiceError(
        'El ejercicio se creó, pero falló la asociación de grupos musculares y no se pudo revertir automáticamente.',
        undefined,
        muscleError,
      )
    }

    const detail =
      muscleError instanceof Error && muscleError.message.trim().length > 0
        ? muscleError.message
        : 'No se pudieron asociar los grupos musculares.'

    throw new ServiceError(
      `${detail} Se ha revertido la creación del ejercicio para que puedas intentarlo de nuevo.`,
      undefined,
      muscleError,
    )
  }

  const hasImagesToUpload = Boolean(submission.images?.imageStart || submission.images?.imageEnd)
  if (!hasImagesToUpload || !submission.images) {
    return {
      workout: createdWorkout,
      imageUploadWarning: null,
      failedImages: null,
    }
  }

  try {
    const updatedWorkout = await uploadWorkoutImages(createdWorkout.id, submission.images)
    return {
      workout: updatedWorkout,
      imageUploadWarning: null,
      failedImages: null,
    }
  } catch {
    return {
      workout: createdWorkout,
      imageUploadWarning: IMAGE_UPLOAD_WARNING_MESSAGE,
      failedImages: submission.images,
    }
  }
}
