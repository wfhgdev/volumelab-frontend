import { useState, type FormEvent } from 'react'
import { Button } from '@/components/atoms/Button/Button'
import { Card } from '@/components/atoms/Card/Card'
import { FormField } from '@/components/molecules/FormField/FormField'
import { SelectFormField } from '@/components/molecules/SelectFormField/SelectFormField'
import type { AuthUser } from '@/types/auth'
import {
  buildAccountProfileUpdate,
  toAccountProfileDraft,
  type AccountProfileDraft,
  type AccountProfileErrors,
  type AccountProfileUpdate,
} from '@/utils/accountProfile'
import { GENDER_OPTIONS, getTodayIsoDate } from '@/utils/registerValidation'

const PROFILE_GENDER_OPTIONS = [{ value: '', label: 'Sin indicar' }, ...GENDER_OPTIONS]

type AccountProfileFormProps = {
  user: AuthUser
  isSaving: boolean
  onSave: (changes: AccountProfileUpdate) => Promise<AuthUser | null>
}

export function AccountProfileForm({ user, isSaving, onSave }: AccountProfileFormProps) {
  const [draft, setDraft] = useState(() => toAccountProfileDraft(user))
  const [errors, setErrors] = useState<AccountProfileErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [saved, setSaved] = useState(false)
  const { changes, errors: validationErrors } = buildAccountProfileUpdate(user, draft)
  const hasChanges = Object.keys(changes).length > 0 || Object.keys(validationErrors).length > 0

  function change(field: keyof AccountProfileDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setSaved(false)
    setSubmitError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving || !hasChanges) return
    setErrors(validationErrors)
    setSubmitError('')
    if (Object.keys(validationErrors).length > 0) return
    try {
      const updated = await onSave(changes)
      if (!updated) return
      setDraft(toAccountProfileDraft(updated))
      setSaved(true)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'No se pudieron guardar los cambios.')
    }
  }

  return (
    <Card>
      <h2 className="mb-5 text-lg font-semibold">Datos personales</h2>
      <form className="flex flex-col gap-5" noValidate onSubmit={(event) => void submit(event)}>
        <FormField
          id="account-name" label="Nombre" autoComplete="given-name" maxLength={150}
          value={draft.name} onChange={(event) => change('name', event.target.value)}
          showLabel required requiredMark disabled={isSaving} error={errors.name}
        />
        <FormField
          id="account-lastname" label="Apellidos" autoComplete="family-name" maxLength={150}
          value={draft.lastname} onChange={(event) => change('lastname', event.target.value)}
          showLabel disabled={isSaving} error={errors.lastname}
        />
        <FormField
          id="account-birth-date" label="Fecha de nacimiento" type="date" autoComplete="bday"
          max={getTodayIsoDate()} value={draft.birth_date}
          onChange={(event) => change('birth_date', event.target.value)}
          showLabel disabled={isSaving} error={errors.birth_date}
        />
        <SelectFormField
          id="account-gender" label="Género" options={PROFILE_GENDER_OPTIONS}
          value={draft.gender} onChange={(event) => change('gender', event.target.value)}
          showLabel disabled={isSaving} error={errors.gender}
        />
        <FormField
          id="account-height" label="Altura (cm)" inputMode="numeric"
          value={draft.height_cm} onChange={(event) => change('height_cm', event.target.value)}
          showLabel disabled={isSaving} error={errors.height_cm}
        />
        {submitError && <p role="alert" className="text-sm text-danger">{submitError}</p>}
        <p role="status" className={saved ? 'text-sm text-accent-light' : 'sr-only'}>
          {saved ? 'Cambios guardados.' : ''}
        </p>
        <Button type="submit" size="cta" disabled={isSaving || !hasChanges}>
          {isSaving ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </form>
    </Card>
  )
}
