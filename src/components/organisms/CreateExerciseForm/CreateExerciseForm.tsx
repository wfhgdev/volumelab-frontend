import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { QuotaCounter } from '@/components/atoms/QuotaCounter/QuotaCounter'
import { ToggleSwitch } from '@/components/atoms/ToggleSwitch/ToggleSwitch'
import { ExerciseTypeSelector } from '@/components/molecules/ExerciseTypeSelector/ExerciseTypeSelector'
import { FormField } from '@/components/molecules/FormField/FormField'
import { MuscleAssignmentList } from '@/components/molecules/MuscleAssignmentList/MuscleAssignmentList'
import { TextAreaField } from '@/components/molecules/TextAreaField/TextAreaField'
import { WorkoutImagePicker } from '@/components/molecules/WorkoutImagePicker/WorkoutImagePicker'
import type { ExerciseType, MuscleGroup, WorkoutImageSlot } from '@/types/catalog'
import type {
  CreateExerciseFieldErrors,
  CreateExerciseFieldName,
  CreateExerciseFormValues,
  CreateExerciseSubmission,
  MuscleAssignmentInput,
} from '@/types/createExercise'
import {
  INITIAL_CREATE_EXERCISE_VALUES,
  toCreateExerciseSubmission,
  validateCreateExerciseField,
  validateCreateExerciseForm,
} from '@/utils/createExerciseValidation'

type SelectedPreviewImage = {
  file: File
  previewUrl: string
}

type SelectedImagesState = {
  start: SelectedPreviewImage | null
  end: SelectedPreviewImage | null
}

type CreateExerciseFormProps = {
  formId: string
  muscleGroups: ReadonlyArray<MuscleGroup>
  publicExercisesCount: number
  publicExercisesLimit: number
  isPublicLimitReached: boolean
  isSubmitting: boolean
  submitError: string | null
  onClearSubmitError: () => void
  onSubmit: (submission: CreateExerciseSubmission) => Promise<void>
}

export function CreateExerciseForm({
  formId,
  muscleGroups,
  publicExercisesCount,
  publicExercisesLimit,
  isPublicLimitReached,
  isSubmitting,
  submitError,
  onClearSubmitError,
  onSubmit,
}: CreateExerciseFormProps) {
  const [values, setValues] = useState<CreateExerciseFormValues>(INITIAL_CREATE_EXERCISE_VALUES)
  const [selectedImages, setSelectedImages] = useState<SelectedImagesState>({
    start: null,
    end: null,
  })
  const [touched, setTouched] = useState<Partial<Record<CreateExerciseFieldName, boolean>>>({})
  const [fieldErrors, setFieldErrors] = useState<CreateExerciseFieldErrors>({})
  const selectedImagesRef = useRef<SelectedImagesState>(selectedImages)

  useEffect(() => {
    selectedImagesRef.current = selectedImages
  }, [selectedImages])

  useEffect(() => {
    return () => {
      if (selectedImagesRef.current.start) {
        URL.revokeObjectURL(selectedImagesRef.current.start.previewUrl)
      }
      if (selectedImagesRef.current.end) {
        URL.revokeObjectURL(selectedImagesRef.current.end.previewUrl)
      }
    }
  }, [])

  function syncFieldError(field: CreateExerciseFieldName, nextValues: CreateExerciseFormValues) {
    if (!touched[field]) {
      return
    }
    setFieldErrors((previous) => ({
      ...previous,
      [field]: validateCreateExerciseField(field, nextValues),
    }))
  }

  function handleNameChange(nextName: string) {
    const nextValues: CreateExerciseFormValues = { ...values, name: nextName }
    setValues(nextValues)
    onClearSubmitError()
    syncFieldError('name', nextValues)
  }

  function handleDescriptionChange(nextDescription: string) {
    const nextValues: CreateExerciseFormValues = { ...values, description: nextDescription }
    setValues(nextValues)
    onClearSubmitError()
    syncFieldError('description', nextValues)
  }

  function handleTypeChange(nextType: ExerciseType) {
    setValues((previous) => ({ ...previous, type: nextType }))
    onClearSubmitError()
  }

  function handleBodyweightChange(isBodyweight: boolean) {
    setValues((previous) => ({
      ...previous,
      is_bodyweight: isBodyweight,
      allow_negative_ballast: isBodyweight ? previous.allow_negative_ballast : false,
    }))
    onClearSubmitError()
  }

  function handlePositiveBallastChange(allowPositiveBallast: boolean) {
    setValues((previous) => ({
      ...previous,
      allow_positive_ballast: allowPositiveBallast,
    }))
    onClearSubmitError()
  }

  function handleNegativeBallastChange(allowNegativeBallast: boolean) {
    setValues((previous) => ({
      ...previous,
      allow_negative_ballast: previous.is_bodyweight ? allowNegativeBallast : false,
    }))
    onClearSubmitError()
  }

  function handlePublicChange(isPublic: boolean) {
    if (isPublicLimitReached) {
      return
    }
    setValues((previous) => ({ ...previous, public: isPublic }))
    onClearSubmitError()
  }

  function handleMusclesChange(nextMuscles: MuscleAssignmentInput[]) {
    const nextValues: CreateExerciseFormValues = { ...values, muscles: nextMuscles }
    setValues(nextValues)
    onClearSubmitError()
    syncFieldError('muscles', nextValues)
  }

  function handleSelectImage(slot: WorkoutImageSlot, file: File) {
    const previewUrl = URL.createObjectURL(file)
    setSelectedImages((previous) => {
      const existing = previous[slot]
      if (existing) {
        URL.revokeObjectURL(existing.previewUrl)
      }
      return {
        ...previous,
        [slot]: { file, previewUrl },
      }
    })
    onClearSubmitError()
  }

  function handleRemoveImage(slot: WorkoutImageSlot) {
    setSelectedImages((previous) => {
      const existing = previous[slot]
      if (existing) {
        URL.revokeObjectURL(existing.previewUrl)
      }
      return {
        ...previous,
        [slot]: null,
      }
    })
    onClearSubmitError()
  }

  function handleBlur(field: CreateExerciseFieldName) {
    setTouched((previous) => ({ ...previous, [field]: true }))
    setFieldErrors((previous) => ({
      ...previous,
      [field]: validateCreateExerciseField(field, values),
    }))
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationErrors = validateCreateExerciseForm(values)
    setTouched({ name: true, description: true, muscles: true })

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      return
    }

    setFieldErrors({})
    await onSubmit(
      toCreateExerciseSubmission(values, isPublicLimitReached, {
        imageStart: selectedImages.start?.file ?? null,
        imageEnd: selectedImages.end?.file ?? null,
      }),
    )
  }

  const publicToggleChecked = isPublicLimitReached ? false : values.public
  const publicDescription = isPublicLimitReached
    ? `Has alcanzado el límite de ${publicExercisesLimit} ejercicios públicos. Este ejercicio se creará como privado.`
    : 'Visible para toda la comunidad en el catálogo.'

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <p className="text-xs tracking-[0.04em] text-placeholder">* Campos obligatorios</p>

      <section className="rounded-2xl border border-divider bg-surface p-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
          Información básica
        </h2>

        <FormField
          id="create-exercise-name"
          label="Nombre del ejercicio"
          showLabel
          requiredMark
          type="text"
          maxLength={150}
          placeholder="Ej. Dominadas pronas"
          value={values.name}
          error={fieldErrors.name}
          disabled={isSubmitting}
          onChange={(event) => handleNameChange(event.target.value)}
          onBlur={() => handleBlur('name')}
          className="mt-4"
        />

        <TextAreaField
          id="create-exercise-description"
          label="Descripción (opcional)"
          showLabel
          maxLength={1000}
          rows={3}
          placeholder="Indicaciones técnicas, agarre o notas de ejecución…"
          value={values.description}
          error={fieldErrors.description}
          disabled={isSubmitting}
          onChange={(event) => handleDescriptionChange(event.target.value)}
          onBlur={() => handleBlur('description')}
          className="mt-6"
        />
      </section>

      <section className="rounded-2xl border border-divider bg-surface p-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
          Tipo y carga
        </h2>

        <div className="mt-4">
          <ExerciseTypeSelector
            value={values.type}
            onChange={handleTypeChange}
            disabled={isSubmitting}
          />
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-divider pt-5">
          <ToggleSwitch
            id="create-exercise-bodyweight"
            label="Peso corporal"
            description="Utiliza tu propio peso corporal como carga base."
            checked={values.is_bodyweight}
            disabled={isSubmitting}
            onChange={handleBodyweightChange}
          />

          <ToggleSwitch
            id="create-exercise-positive-ballast"
            label="Permite lastre positivo (+kg)"
            description="Permite añadir peso externo, como discos en una barra o cinturón de lastre."
            checked={values.allow_positive_ballast}
            disabled={isSubmitting}
            onChange={handlePositiveBallastChange}
          />

          {values.is_bodyweight && (
            <ToggleSwitch
              id="create-exercise-negative-ballast"
              label="Permite lastre negativo (-kg)"
              description="Permite asistencia externa, como bandas de resistencia o máquina asistida."
              checked={values.allow_negative_ballast}
              disabled={isSubmitting}
              onChange={handleNegativeBallastChange}
            />
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-divider bg-surface p-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
          Músculos implicados
          <span className="ml-1 text-accent-light" aria-hidden="true">
            *
          </span>
        </h2>
        <p className="mt-1.5 text-xs text-muted">
          Añade al menos un músculo primario. Puedes marcar varios primarios.
        </p>

        <div className="mt-4">
          <MuscleAssignmentList
            muscleGroups={muscleGroups}
            assignments={values.muscles}
            onChange={handleMusclesChange}
            error={fieldErrors.muscles}
            disabled={isSubmitting}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-divider bg-surface p-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
          Imágenes del ejercicio
        </h2>
        <p className="mt-1.5 text-xs text-muted">
          Añade la posición inicial y final para ilustrar la ejecución.
        </p>

        <div className="mt-4">
          <WorkoutImagePicker
            startPreviewUrl={selectedImages.start?.previewUrl ?? null}
            endPreviewUrl={selectedImages.end?.previewUrl ?? null}
            onSelectFile={handleSelectImage}
            onRemoveFile={handleRemoveImage}
            disabled={isSubmitting}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-divider bg-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            Visibilidad
          </h2>
          <QuotaCounter
            current={publicExercisesCount}
            max={publicExercisesLimit}
            label="públicos"
          />
        </div>

        <ToggleSwitch
          id="create-exercise-public"
          label="Hacer público"
          description={publicDescription}
          checked={publicToggleChecked}
          disabled={isSubmitting || isPublicLimitReached}
          onChange={handlePublicChange}
          className="mt-4"
        />
      </section>

      {submitError && (
        <div
          role="alert"
          className="rounded-2xl border border-danger/40 bg-surface p-4 text-sm text-danger"
        >
          {submitError}
        </div>
      )}
    </form>
  )
}
