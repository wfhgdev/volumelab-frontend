import type { Workout, WorkoutCreate, WorkoutListParams, WorkoutUpdate } from '@/types/catalog'
import type { CreateExerciseSubmission } from '@/types/createExercise'
import { createMuscleWorkout } from './muscleWorkoutService'
import { createCrudService, ServiceError } from './serviceHelper'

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

export async function createWorkoutWithMuscles(
  submission: CreateExerciseSubmission,
): Promise<Workout> {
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
    return createdWorkout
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
}
