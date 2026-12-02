import type {
  TrainingWeek,
  TrainingWeekCreate,
  TrainingWeekListParams,
  TrainingWeekUpdate,
} from '@/types/training'
import { createCrudService } from './serviceHelper'

const trainingWeekCrud = createCrudService<
  TrainingWeek,
  TrainingWeekCreate,
  TrainingWeekUpdate,
  TrainingWeekListParams
>('/training-weeks', {
  list: 'No se pudieron obtener las semanas de entrenamiento.',
  get: 'No se pudo obtener la semana de entrenamiento.',
  create: 'No se pudo crear la semana de entrenamiento.',
  update: 'No se pudo actualizar la semana de entrenamiento.',
  remove: 'No se pudo eliminar la semana de entrenamiento.',
})

export const listTrainingWeeks = trainingWeekCrud.list
export const getTrainingWeek = trainingWeekCrud.getById
export const createTrainingWeek = trainingWeekCrud.create
export const updateTrainingWeek = trainingWeekCrud.update
export const deleteTrainingWeek = trainingWeekCrud.remove
