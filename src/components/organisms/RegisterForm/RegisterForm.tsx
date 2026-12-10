import { useState, type SubmitEvent } from 'react'
import { Button } from '@/components/atoms/Button/Button'
import { FormField } from '@/components/molecules/FormField/FormField'
import { SelectFormField } from '@/components/molecules/SelectFormField/SelectFormField'
import { RegisterServiceError } from '@/utils/authErrors'
import type { RegisterFieldErrors, RegisterFieldName, RegisterPayload } from '@/types/auth'
import {
  GENDER_OPTIONS,
  getTodayIsoDate,
  INITIAL_REGISTER_VALUES,
  toRegisterPayload,
  validateRegisterField,
  validateRegisterForm,
  type RegisterFormValues,
} from '@/utils/registerValidation'

type RegisterFormProps = {
  onSubmit: (payload: RegisterPayload) => Promise<void>
}

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const [values, setValues] = useState<RegisterFormValues>(INITIAL_REGISTER_VALUES)
  const [touched, setTouched] = useState<Partial<Record<RegisterFieldName, boolean>>>({})
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const todayIsoDate = getTodayIsoDate()

  function updateField(field: RegisterFieldName, value: string) {
    const nextValues = { ...values, [field]: value } as RegisterFormValues
    setValues(nextValues)
    setGeneralError(null)

    if (!touched[field]) {
      return
    }

    const nextErrors: RegisterFieldErrors = {
      ...fieldErrors,
      [field]: validateRegisterField(field, nextValues),
    }

    if (field === 'password' && touched.confirmPassword) {
      nextErrors.confirmPassword = validateRegisterField('confirmPassword', nextValues)
    }

    setFieldErrors(nextErrors)
  }

  function handleBlur(field: RegisterFieldName) {
    setTouched((prev) => ({ ...prev, [field]: true }))
    setFieldErrors((prev) => ({
      ...prev,
      [field]: validateRegisterField(field, values),
    }))
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateRegisterForm(values)

    setTouched({
      name: true,
      lastname: true,
      email: true,
      password: true,
      confirmPassword: true,
      birth_date: true,
      gender: true,
      height_cm: true,
      initial_weight_kg: true,
    })

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setGeneralError(null)
      return
    }

    setFieldErrors({})
    setGeneralError(null)
    setIsSubmitting(true)

    try {
      await onSubmit(toRegisterPayload(values))
    } catch (error) {
      if (error instanceof RegisterServiceError) {
        setFieldErrors(error.fieldErrors)
        setGeneralError(error.message)
      } else {
        setGeneralError(
          error instanceof Error ? error.message : 'No se pudo completar el registro.',
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="mb-6 text-xs tracking-[0.04em] text-placeholder">* Campos obligatorios</p>

      <FormField
        id="register-name"
        label="Nombre"
        showLabel
        requiredMark
        type="text"
        autoComplete="given-name"
        placeholder="Tu nombre"
        value={values.name}
        error={fieldErrors.name}
        onChange={(event) => updateField('name', event.target.value)}
        onBlur={() => handleBlur('name')}
      />

      <FormField
        id="register-lastname"
        label="Apellidos"
        showLabel
        requiredMark
        type="text"
        autoComplete="family-name"
        placeholder="Tus apellidos"
        value={values.lastname}
        error={fieldErrors.lastname}
        onChange={(event) => updateField('lastname', event.target.value)}
        onBlur={() => handleBlur('lastname')}
        className="mt-6"
      />

      <FormField
        id="register-email"
        label="Email"
        showLabel
        requiredMark
        type="email"
        autoComplete="email"
        placeholder="correo@ejemplo.com"
        value={values.email}
        error={fieldErrors.email}
        onChange={(event) => updateField('email', event.target.value)}
        onBlur={() => handleBlur('email')}
        className="mt-6"
      />

      <FormField
        id="register-password"
        label="Contraseña"
        showLabel
        requiredMark
        showPasswordToggle
        type="password"
        autoComplete="new-password"
        placeholder="Mín. 8 caracteres, mayús., minús. y número"
        value={values.password}
        error={fieldErrors.password}
        onChange={(event) => updateField('password', event.target.value)}
        onBlur={() => handleBlur('password')}
        className="mt-6"
      />

      <FormField
        id="register-confirm-password"
        label="Confirmar contraseña"
        showLabel
        requiredMark
        showPasswordToggle
        type="password"
        autoComplete="new-password"
        placeholder="Repite tu contraseña"
        value={values.confirmPassword}
        error={fieldErrors.confirmPassword}
        onChange={(event) => updateField('confirmPassword', event.target.value)}
        onBlur={() => handleBlur('confirmPassword')}
        className="mt-6"
      />

      <FormField
        id="register-birth-date"
        label="Fecha de nacimiento"
        showLabel
        requiredMark
        type="date"
        autoComplete="bday"
        max={todayIsoDate}
        value={values.birth_date}
        error={fieldErrors.birth_date}
        onChange={(event) => updateField('birth_date', event.target.value)}
        onBlur={() => handleBlur('birth_date')}
        className="mt-6 [color-scheme:dark]"
      />

      <SelectFormField
        id="register-gender"
        label="Género"
        showLabel
        requiredMark
        options={GENDER_OPTIONS}
        placeholder="Selecciona una opción"
        value={values.gender}
        error={fieldErrors.gender}
        onChange={(event) => updateField('gender', event.target.value)}
        onBlur={() => handleBlur('gender')}
        className="mt-6"
      />

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <FormField
          id="register-height"
          label="Altura (cm)"
          showLabel
          requiredMark
          type="number"
          inputMode="numeric"
          min={100}
          max={250}
          step={1}
          placeholder="175"
          value={values.height_cm}
          error={fieldErrors.height_cm}
          onChange={(event) => updateField('height_cm', event.target.value)}
          onBlur={() => handleBlur('height_cm')}
        />

        <FormField
          id="register-initial-weight"
          label="Peso inicial (kg)"
          showLabel
          requiredMark
          type="number"
          inputMode="decimal"
          min={30}
          max={300}
          step="0.1"
          placeholder="72.5"
          value={values.initial_weight_kg}
          error={fieldErrors.initial_weight_kg}
          onChange={(event) => updateField('initial_weight_kg', event.target.value)}
          onBlur={() => handleBlur('initial_weight_kg')}
        />
      </div>

      {generalError && (
        <p role="alert" className="mt-5 text-sm text-danger">
          {generalError}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} className="mt-9">
        {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>
    </form>
  )
}
