import type {
  RegisterFieldErrors,
  RegisterFieldName,
  RegisterPayload,
  UserGender,
} from '@/types/auth'

export type RegisterFormValues = {
  name: string
  lastname: string
  email: string
  password: string
  confirmPassword: string
  birth_date: string
  gender: '' | UserGender
  height_cm: string
  initial_weight_kg: string
}

export const INITIAL_REGISTER_VALUES: RegisterFormValues = {
  name: '',
  lastname: '',
  email: '',
  password: '',
  confirmPassword: '',
  birth_date: '',
  gender: '',
  height_cm: '',
  initial_weight_kg: '',
}

export const GENDER_OPTIONS: readonly { value: UserGender; label: string }[] = [
  { value: 'HOMBRE', label: 'Hombre' },
  { value: 'MUJER', label: 'Mujer' },
  { value: 'PREFIERO NO DECIR', label: 'Prefiero no decir' },
]

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const INTEGER_PATTERN = /^\d+$/
const WEIGHT_PATTERN = /^\d+(?:[.,]\d{1,2})?$/
const UPPERCASE_PATTERN = /\p{Lu}/u
const LOWERCASE_PATTERN = /\p{Ll}/u
const DIGIT_PATTERN = /\d/
const MIN_AGE_YEARS = 14
const MIN_HEIGHT_CM = 100
const MAX_HEIGHT_CM = 250
const MIN_WEIGHT_KG = 30
const MAX_WEIGHT_KG = 300
const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 128

const VALID_GENDERS = new Set<string>(GENDER_OPTIONS.map((option) => option.value))

export function getTodayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseIsoDate(rawDate: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    return null
  }
  const [yearPart, monthPart, dayPart] = rawDate.split('-').map(Number)
  const parsed = new Date(yearPart, monthPart - 1, dayPart)
  if (
    parsed.getFullYear() !== yearPart ||
    parsed.getMonth() !== monthPart - 1 ||
    parsed.getDate() !== dayPart
  ) {
    return null
  }
  return parsed
}

function calculateAge(birthDate: Date, today: Date): number {
  let age = today.getFullYear() - birthDate.getFullYear()
  const hasHadBirthdayThisYear =
    today.getMonth() > birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate())
  if (!hasHadBirthdayThisYear) {
    age -= 1
  }
  return age
}

function validateRequiredText(value: string, label: string, maxLength: number): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) {
    return `El campo ${label} es obligatorio.`
  }
  if (trimmed.length > maxLength) {
    return `El campo ${label} no puede superar ${maxLength} caracteres.`
  }
  return undefined
}

function validateBirthDate(value: string): string | undefined {
  if (!value) {
    return 'La fecha de nacimiento es obligatoria.'
  }
  const parsed = parseIsoDate(value)
  if (!parsed) {
    return 'Introduce una fecha de nacimiento válida.'
  }
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (parsed > today) {
    return 'La fecha de nacimiento no puede ser futura.'
  }
  if (calculateAge(parsed, today) < MIN_AGE_YEARS) {
    return `Debes tener al menos ${MIN_AGE_YEARS} años para registrarte.`
  }
  return undefined
}

function validatePassword(value: string): string | undefined {
  if (!value) {
    return 'La contraseña es obligatoria.'
  }
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`
  }
  if (value.length > MAX_PASSWORD_LENGTH) {
    return `La contraseña no puede superar ${MAX_PASSWORD_LENGTH} caracteres.`
  }
  if (
    !UPPERCASE_PATTERN.test(value) ||
    !LOWERCASE_PATTERN.test(value) ||
    !DIGIT_PATTERN.test(value)
  ) {
    return 'Debe incluir al menos una mayúscula, una minúscula y un número.'
  }
  return undefined
}

export function validateRegisterField(
  field: RegisterFieldName,
  values: RegisterFormValues,
): string | undefined {
  switch (field) {
    case 'name':
      return validateRequiredText(values.name, 'nombre', 150)
    case 'lastname':
      return validateRequiredText(values.lastname, 'apellidos', 150)
    case 'email': {
      const cleaned = values.email.trim()
      if (!cleaned) {
        return 'El email es obligatorio.'
      }
      if (cleaned.length > 255 || !EMAIL_PATTERN.test(cleaned)) {
        return 'Introduce un email válido.'
      }
      return undefined
    }
    case 'password':
      return validatePassword(values.password)
    case 'confirmPassword':
      if (!values.confirmPassword) {
        return 'Confirma tu contraseña.'
      }
      if (values.confirmPassword !== values.password) {
        return 'Las contraseñas no coinciden.'
      }
      return undefined
    case 'birth_date':
      return validateBirthDate(values.birth_date)
    case 'gender':
      if (!values.gender || !VALID_GENDERS.has(values.gender)) {
        return 'Selecciona un género.'
      }
      return undefined
    case 'height_cm': {
      const raw = values.height_cm.trim()
      if (!raw) {
        return 'La altura es obligatoria.'
      }
      if (!INTEGER_PATTERN.test(raw)) {
        return 'Introduce un número entero en centímetros.'
      }
      const height = Number(raw)
      if (height < MIN_HEIGHT_CM || height > MAX_HEIGHT_CM) {
        return `La altura debe estar entre ${MIN_HEIGHT_CM} y ${MAX_HEIGHT_CM} cm.`
      }
      return undefined
    }
    case 'initial_weight_kg': {
      const raw = values.initial_weight_kg.trim()
      if (!raw) {
        return 'El peso inicial es obligatorio.'
      }
      if (!WEIGHT_PATTERN.test(raw)) {
        return 'Introduce un peso válido (hasta 2 decimales).'
      }
      const weight = Number(raw.replace(',', '.'))
      if (weight < MIN_WEIGHT_KG || weight > MAX_WEIGHT_KG) {
        return `El peso inicial debe estar entre ${MIN_WEIGHT_KG} y ${MAX_WEIGHT_KG} kg.`
      }
      return undefined
    }
  }
}

export function validateRegisterForm(values: RegisterFormValues): RegisterFieldErrors {
  const fields: RegisterFieldName[] = [
    'name',
    'lastname',
    'email',
    'password',
    'confirmPassword',
    'birth_date',
    'gender',
    'height_cm',
    'initial_weight_kg',
  ]
  const errors: RegisterFieldErrors = {}
  for (const field of fields) {
    const message = validateRegisterField(field, values)
    if (message) {
      errors[field] = message
    }
  }
  return errors
}

export function toRegisterPayload(values: RegisterFormValues): RegisterPayload {
  return {
    name: values.name.trim(),
    lastname: values.lastname.trim(),
    email: values.email.trim().toLowerCase(),
    password: values.password,
    birth_date: values.birth_date,
    gender: values.gender as UserGender,
    height_cm: Number(values.height_cm.trim()),
    initial_weight_kg: Number(values.initial_weight_kg.trim().replace(',', '.')),
  }
}
