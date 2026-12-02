import type {
  WeightHistory,
  WeightHistoryCreate,
  WeightHistoryListParams,
  WeightHistoryUpdate,
} from '@/types/tracking'
import { createCrudService } from './serviceHelper'

const weightHistoryCrud = createCrudService<
  WeightHistory,
  WeightHistoryCreate,
  WeightHistoryUpdate,
  WeightHistoryListParams
>('/weight-history', {
  list: 'No se pudo obtener el historial de peso.',
  get: 'No se pudo obtener el registro de peso.',
  create: 'No se pudo registrar el peso.',
  update: 'No se pudo actualizar el registro de peso.',
  remove: 'No se pudo eliminar el registro de peso.',
})

export const listWeightHistory = weightHistoryCrud.list
export const getWeightHistory = weightHistoryCrud.getById
export const createWeightHistory = weightHistoryCrud.create
export const updateWeightHistory = weightHistoryCrud.update
export const deleteWeightHistory = weightHistoryCrud.remove
