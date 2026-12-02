import type { AppUser, AppUserCreate, AppUserUpdate, PaginationParams } from '@/types/appUser'
import { createCrudService } from './serviceHelper'

const appUserCrud = createCrudService<AppUser, AppUserCreate, AppUserUpdate, PaginationParams>(
  '/app-users',
  {
    list: 'No se pudo obtener la lista de usuarios.',
    get: 'No se pudo obtener el usuario.',
    create: 'No se pudo crear el usuario.',
    update: 'No se pudo actualizar el usuario.',
    remove: 'No se pudo eliminar el usuario.',
  },
)

export const listAppUsers = appUserCrud.list
export const getAppUser = appUserCrud.getById
export const createAppUser = appUserCrud.create
export const updateAppUser = appUserCrud.update
export const deleteAppUser = appUserCrud.remove
