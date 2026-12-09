import type {
  WorkoutSet,
  WorkoutSetCreate,
  WorkoutSetListParams,
  WorkoutSetUpdate,
} from '@/types/training'
import { collectPages } from './pagination'
import { createCrudService } from './serviceHelper'

const workoutSetCrud = createCrudService<
  WorkoutSet,
  WorkoutSetCreate,
  WorkoutSetUpdate,
  WorkoutSetListParams
>('/workout-sets', {
  list: 'No se pudieron obtener las series.',
  get: 'No se pudo obtener la serie.',
  create: 'No se pudo crear la serie.',
  update: 'No se pudo actualizar la serie.',
  remove: 'No se pudo eliminar la serie.',
})

export const listWorkoutSets = workoutSetCrud.list
export const getWorkoutSet = workoutSetCrud.getById
export const createWorkoutSet = workoutSetCrud.create
export const updateWorkoutSet = workoutSetCrud.update
export const deleteWorkoutSet = workoutSetCrud.remove

export function listSessionSets(sessionId: number, signal?: AbortSignal): Promise<WorkoutSet[]> {
  return collectPages((page, options) => listWorkoutSets({ ...page, session_id: sessionId }, options), signal)
}
