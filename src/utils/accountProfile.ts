import type { AppUserUpdate } from '../types/appUser.ts'
import type { AuthUser, UserGender } from '../types/auth.ts'
import { getTodayIsoDate, GENDER_OPTIONS } from './registerValidation.ts'
import { isValidIsoDate } from './sessionMetadata.ts'

export type AccountProfileUpdate = Pick<AppUserUpdate, 'name' | 'lastname' | 'birth_date' | 'gender' | 'height_cm'>

export type AccountProfileDraft = {
  name: string
  lastname: string
  birth_date: string
  gender: string
  height_cm: string
}

export type AccountProfileErrors = Partial<Record<keyof AccountProfileDraft, string>>

export function toAccountProfileDraft(user: AuthUser): AccountProfileDraft {
  return {
    name: user.name,
    lastname: user.lastname ?? '',
    birth_date: user.birth_date ?? '',
    gender: user.gender ?? '',
    height_cm: user.height_cm == null ? '' : String(user.height_cm),
  }
}

export function buildAccountProfileUpdate(user: AuthUser, draft: AccountProfileDraft) {
  const errors: AccountProfileErrors = {}
  const changes: AccountProfileUpdate = {}
  const name = draft.name.trim()
  const lastname = draft.lastname.trim() || null
  const birthDate = draft.birth_date || null
  const gender = draft.gender || null
  const height = draft.height_cm.trim() ? Number(draft.height_cm) : null

  if (name !== user.name) {
    if (!name || name.length > 150) errors.name = 'Introduce un nombre de entre 1 y 150 caracteres.'
    else changes.name = name
  }
  if (lastname !== user.lastname) {
    if (lastname && lastname.length > 150) errors.lastname = 'Los apellidos no pueden superar los 150 caracteres.'
    else changes.lastname = lastname
  }
  if (birthDate !== (user.birth_date ?? null)) {
    if (birthDate && (!isValidIsoDate(birthDate) || birthDate > getTodayIsoDate())) {
      errors.birth_date = 'Introduce una fecha de nacimiento válida que no sea futura.'
    } else changes.birth_date = birthDate
  }
  if (gender !== (user.gender ?? null)) {
    if (gender && !GENDER_OPTIONS.some((option) => option.value === gender)) errors.gender = 'Selecciona una opción válida.'
    else changes.gender = gender as UserGender | null
  }
  if (height !== (user.height_cm ?? null)) {
    if (height !== null && (!/^\d+$/.test(draft.height_cm.trim()) || height < 50 || height > 300)) {
      errors.height_cm = 'Introduce una altura entera entre 50 y 300 cm.'
    } else changes.height_cm = height
  }
  return { changes, errors }
}
