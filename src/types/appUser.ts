import type { UserGender } from '@/types/auth'

export type UserRole = 'ADMIN' | 'CLIENTE'
export type UserStatus = 'ACTIVO' | 'BLOQUEADO'

export type PaginationParams = {
  skip?: number
  limit?: number
}

export type AppUser = {
  id: number
  name: string
  lastname: string | null
  email: string
  birth_date: string | null
  gender: UserGender | null
  height_cm: number | null
  role: UserRole
  status: UserStatus
  created_at: string
}

export type AppUserCreate = {
  name: string
  lastname?: string | null
  email: string
  password: string
  birth_date?: string | null
  gender?: UserGender | null
  height_cm?: number | null
  role?: UserRole
  status?: UserStatus
}

export type AppUserUpdate = {
  name?: string | null
  lastname?: string | null
  email?: string | null
  password?: string | null
  birth_date?: string | null
  gender?: UserGender | null
  height_cm?: number | null
  role?: UserRole | null
  status?: UserStatus | null
}
