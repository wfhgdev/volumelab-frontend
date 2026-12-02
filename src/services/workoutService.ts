import type { Workout, WorkoutCreate, WorkoutListParams, WorkoutUpdate } from '@/types/catalog'
import { createCrudService } from './serviceHelper'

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
