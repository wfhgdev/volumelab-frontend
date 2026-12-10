import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BackButton } from '@/components/atoms/BackButton/BackButton'
import { Button } from '@/components/atoms/Button/Button'
import { CreateExerciseForm } from '@/components/organisms/CreateExerciseForm/CreateExerciseForm'
import { AppLayout } from '@/components/templates/AppLayout/AppLayout'
import { useCreateExercise } from '@/hooks/useCreateExercise'
import { PATHS } from '@/routes/paths'
import { getSessionContext, withSessionContext } from '@/utils/sessionNavigation'
import type { CreateExerciseSubmission } from '@/types/createExercise'

const CREATE_EXERCISE_FORM_ID = 'create-exercise-form'

function CreateExerciseSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">Cargando formulario de creación de ejercicio…</span>
      <div className="h-44 animate-pulse rounded-2xl border border-divider bg-surface p-5" />
      <div className="h-52 animate-pulse rounded-2xl border border-divider bg-surface p-5" />
      <div className="h-40 animate-pulse rounded-2xl border border-divider bg-surface p-5" />
    </div>
  )
}

export function CreateExercise() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const targetSessionId = getSessionContext(search)
  const {
    muscleGroups,
    publicExercisesCount,
    publicExercisesLimit,
    isPublicLimitReached,
    isLoading,
    loadError,
    reload,
    createExercise,
  } = useCreateExercise()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1)
      return
    }
    navigate(withSessionContext(PATHS.CATALOG, targetSessionId))
  }

  async function handleSubmit(submission: CreateExerciseSubmission) {
    setSubmitError(null)
    setIsSubmitting(true)
    try {
      const { workout: createdWorkout, imageUploadWarning, failedImages } =
        await createExercise(submission)
      navigate(
        withSessionContext(
          PATHS.EXERCISE_DETAIL.replace(':id', String(createdWorkout.id)),
          targetSessionId,
        ),
        {
          replace: true,
          state: imageUploadWarning
            ? {
                imageUploadWarning,
                pendingImages: failedImages ?? undefined,
              }
            : undefined,
        },
      )
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'No se pudo crear el ejercicio.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const header = (
    <header className="mb-6 flex items-center gap-3">
      <BackButton onClick={handleBack} />
      <h1 className="text-[22px] font-bold tracking-tight text-white">Crear ejercicio</h1>
    </header>
  )

  const canSubmit = !isLoading && !loadError && muscleGroups.length > 0

  const footer = canSubmit ? (
    <Button
      type="submit"
      form={CREATE_EXERCISE_FORM_ID}
      disabled={isSubmitting}
      className="cursor-pointer text-base font-semibold tracking-normal disabled:cursor-not-allowed"
    >
      {isSubmitting ? 'Creando ejercicio…' : 'Crear ejercicio'}
    </Button>
  ) : undefined

  return (
    <AppLayout header={header} footer={footer} mainClassName="pb-6">
      {isLoading && <CreateExerciseSkeleton />}

      {!isLoading && loadError && (
        <section
          role="alert"
          className="rounded-2xl border border-danger/40 bg-surface p-6 text-center"
        >
          <h2 className="text-lg font-bold text-white">Error al cargar el formulario</h2>
          <p className="mt-2 text-sm text-danger">{loadError}</p>
          <Button type="button" onClick={reload} className="mt-6 cursor-pointer text-base">
            Reintentar
          </Button>
        </section>
      )}

      {!isLoading && !loadError && muscleGroups.length === 0 && (
        <section className="rounded-2xl border border-divider bg-surface p-6 text-center">
          <h2 className="text-lg font-bold text-white">No hay grupos musculares disponibles</h2>
          <p className="mt-2 text-sm text-muted">
            Es necesario contar con grupos musculares configurados para crear un ejercicio.
          </p>
          <Button
            type="button"
            onClick={() => navigate(withSessionContext(PATHS.CATALOG, targetSessionId))}
            className="mt-6 cursor-pointer text-base"
          >
            Volver al catálogo
          </Button>
        </section>
      )}

      {canSubmit && (
        <CreateExerciseForm
          formId={CREATE_EXERCISE_FORM_ID}
          muscleGroups={muscleGroups}
          publicExercisesCount={publicExercisesCount}
          publicExercisesLimit={publicExercisesLimit}
          isPublicLimitReached={isPublicLimitReached}
          isSubmitting={isSubmitting}
          submitError={submitError}
          onClearSubmitError={() => setSubmitError(null)}
          onSubmit={handleSubmit}
        />
      )}
    </AppLayout>
  )
}
