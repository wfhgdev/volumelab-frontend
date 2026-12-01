import type {
  Mesocycle,
  MesocycleCreate,
  MesocycleListParams,
  MesocycleUpdate,
} from '@/types/training'
import { createCrudService } from './serviceHelper'

const mesocycleCrud = createCrudService<
  Mesocycle,
  MesocycleCreate,
  MesocycleUpdate,
  MesocycleListParams
>('/mesocycles', {
  list: 'No se pudieron obtener los mesociclos.',
  get: 'No se pudo obtener el mesociclo.',
  create: 'No se pudo crear el mesociclo.',
  update: 'No se pudo actualizar el mesociclo.',
  remove: 'No se pudo eliminar el mesociclo.',
})

export const listMesocycles = mesocycleCrud.list
export const getMesocycle = mesocycleCrud.getById
export const createMesocycle = mesocycleCrud.create
export const updateMesocycle = mesocycleCrud.update
export const deleteMesocycle = mesocycleCrud.remove
