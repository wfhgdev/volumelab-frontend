import { useState, type ChangeEvent } from 'react'
import type { WorkoutImageSlot } from '@/types/catalog'
import {
  getWorkoutImageSlotLabel,
  WORKOUT_IMAGE_ACCEPT,
} from '@/utils/workoutImages'

const IMAGE_SLOTS: ReadonlyArray<WorkoutImageSlot> = ['start', 'end']

type ExerciseImagesCardProps = {
  exerciseName: string
  imageStartUrl: string | null
  imageEndUrl: string | null
  canManage: boolean
  uploadingSlot: WorkoutImageSlot | null
  deletingSlot: WorkoutImageSlot | null
  isRetrying?: boolean
  error: string | null
  onUploadImage: (slot: WorkoutImageSlot, file: File) => Promise<void>
  onRequestDeleteImage: (slot: WorkoutImageSlot) => void
}

export function ExerciseImagesCard({
  exerciseName,
  imageStartUrl,
  imageEndUrl,
  canManage,
  uploadingSlot,
  deletingSlot,
  isRetrying = false,
  error,
  onUploadImage,
  onRequestDeleteImage,
}: ExerciseImagesCardProps) {
  const [failedUrls, setFailedUrls] = useState<Record<WorkoutImageSlot, string | null>>({
    start: null,
    end: null,
  })

  const imageUrls: Record<WorkoutImageSlot, string | null> = {
    start: imageStartUrl?.trim() || null,
    end: imageEndUrl?.trim() || null,
  }

  const visibleSlots = canManage
    ? IMAGE_SLOTS
    : IMAGE_SLOTS.filter((slot) => Boolean(imageUrls[slot]))

  if (visibleSlots.length === 0) {
    return null
  }

  const isBusy = uploadingSlot !== null || deletingSlot !== null || isRetrying

  function handleFileChange(slot: WorkoutImageSlot, event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null
    event.target.value = ''
    if (!selectedFile) {
      return
    }
    void onUploadImage(slot, selectedFile)
  }

  return (
    <section className="rounded-2xl border border-divider bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
          EJECUCIÓN DEL EJERCICIO
        </h2>
        {canManage && (
          <span className="text-[11px] text-muted">JPEG, PNG o WebP · máx. 5 MB</span>
        )}
      </div>

      <div
        className={`mt-4 grid gap-3 ${
          visibleSlots.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
        }`}
      >
        {visibleSlots.map((slot) => {
          const label = getWorkoutImageSlotLabel(slot)
          const imageUrl = imageUrls[slot]
          const isImageBroken = Boolean(imageUrl && failedUrls[slot] === imageUrl)
          const hasValidImage = Boolean(imageUrl && !isImageBroken)
          const inputId = `exercise-detail-image-${slot}`
          const isUploadingCurrent = uploadingSlot === slot
          const isDeletingCurrent = deletingSlot === slot

          return (
            <figure
              key={slot}
              className="m-0 flex flex-col gap-2.5 rounded-xl border border-divider bg-surface-2/60 p-3"
            >
              <figcaption className="text-xs font-semibold text-white">{label}</figcaption>

              {canManage && (
                <input
                  id={inputId}
                  type="file"
                  accept={WORKOUT_IMAGE_ACCEPT}
                  disabled={isBusy}
                  onChange={(event) => handleFileChange(slot, event)}
                  className="peer sr-only"
                />
              )}

              {hasValidImage && imageUrl ? (
                <div
                  className={`flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-divider bg-surface ${
                    visibleSlots.length === 1 ? 'mx-auto max-w-64' : ''
                  }`.trim()}
                >
                  <img
                    src={imageUrl}
                    alt={`${label} de ${exerciseName}`}
                    loading="lazy"
                    decoding="async"
                    onError={() =>
                      setFailedUrls((previous) => ({ ...previous, [slot]: imageUrl }))
                    }
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : canManage ? (
                <label
                  htmlFor={inputId}
                  className={`flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-surface/60 px-2 text-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-light ${
                    isBusy
                      ? 'cursor-not-allowed opacity-50'
                      : 'cursor-pointer hover:border-accent-light'
                  }`}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="text-accent"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <circle cx="8.5" cy="10" r="1.5" />
                    <path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.1 0L7 18" />
                  </svg>
                  <span className="text-xs font-medium text-muted">
                    {isUploadingCurrent
                      ? 'Subiendo…'
                      : isImageBroken
                        ? 'Reemplazar imagen'
                        : 'Subir imagen'}
                  </span>
                </label>
              ) : (
                <div className="flex aspect-square w-full items-center justify-center rounded-lg border border-divider bg-surface px-3 text-center">
                  <span className="text-xs text-muted">No se pudo cargar la imagen.</span>
                </div>
              )}

              {canManage && imageUrl && (
                <div className="grid grid-cols-2 gap-1.5">
                  <label
                    htmlFor={inputId}
                    className={`inline-flex items-center justify-center rounded-lg border border-line bg-surface px-2 py-1.5 text-center text-xs font-medium text-white transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-light ${
                      isBusy
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-pointer hover:border-accent-light hover:text-accent-light'
                    }`}
                  >
                    {isUploadingCurrent ? 'Subiendo…' : 'Cambiar'}
                  </label>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onRequestDeleteImage(slot)}
                    className="cursor-pointer rounded-lg border border-divider bg-surface px-2 py-1.5 text-xs font-medium text-danger transition-colors hover:border-danger/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isDeletingCurrent ? 'Borrando…' : 'Eliminar'}
                  </button>
                </div>
              )}
            </figure>
          )
        })}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs text-danger">
          {error}
        </p>
      )}
    </section>
  )
}
