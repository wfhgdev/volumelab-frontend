import type {
  MuscleGroup,
  MuscleGroupCreate,
  MuscleGroupListParams,
  MuscleGroupUpdate,
} from '@/types/catalog'
import { createCrudService } from './serviceHelper'

const muscleGroupCrud = createCrudService<
  MuscleGroup,
  MuscleGroupCreate,
  MuscleGroupUpdate,
  MuscleGroupListParams
>('/muscle-groups', {
  list: 'No se pudieron obtener los grupos musculares.',
  get: 'No se pudo obtener el grupo muscular.',
  create: 'No se pudo crear el grupo muscular.',
  update: 'No se pudo actualizar el grupo muscular.',
  remove: 'No se pudo eliminar el grupo muscular.',
})

export const listMuscleGroups = muscleGroupCrud.list
export const getMuscleGroup = muscleGroupCrud.getById
export const createMuscleGroup = muscleGroupCrud.create
export const updateMuscleGroup = muscleGroupCrud.update
export const deleteMuscleGroup = muscleGroupCrud.remove
