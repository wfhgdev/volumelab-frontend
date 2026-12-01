export type LoginCredentials = {
  email: string
  password: string
}

export type LoginResponse = {
  token: string
}

export type UserGender = 'HOMBRE' | 'MUJER' | 'PREFIERO NO DECIR'

export type RegisterPayload = {
  name: string
  lastname: string
  email: string
  password: string
  birth_date: string
  gender: UserGender
  height_cm: number
  initial_weight_kg: number
}

export type RegisteredUserResponse = {
  id: number
  name: string
  lastname: string
  email: string
  birth_date: string
  gender: UserGender
  height_cm: number
  role: 'ADMIN' | 'CLIENTE'
  status: 'ACTIVO' | 'BLOQUEADO'
  created_at: string
}

export type RegisterFieldName =
  | 'name'
  | 'lastname'
  | 'email'
  | 'password'
  | 'confirmPassword'
  | 'birth_date'
  | 'gender'
  | 'height_cm'
  | 'initial_weight_kg'

export type RegisterFieldErrors = Partial<Record<RegisterFieldName, string>>
