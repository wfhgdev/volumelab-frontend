export type LoginCredentials = {
  email: string
  password: string
}

export type LoginResponse = {
  token: string
}

export type UserRole = 'ADMIN' | 'CLIENTE'

export type UserStatus = 'ACTIVO' | 'BLOQUEADO'

export type UserGender = 'HOMBRE' | 'MUJER' | 'PREFIERO NO DECIR'

export type AuthUser = {
  id: number
  name: string
  lastname: string | null
  email: string
  role: UserRole
  status: UserStatus
  created_at: string
  birth_date?: string | null
  gender?: UserGender | null
  height_cm?: number | null
}
