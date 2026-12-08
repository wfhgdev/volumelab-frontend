import { useState, type ChangeEvent } from 'react'
import type { WorkoutImageSlot } from '@/types/catalog'
import {
  getWorkoutImageSlotLabel,
  validateWorkoutImageFile,
  WORKOUT_IMAGE_ACCEPT,
} from '@/utils/workoutImages'

const IMAGE_SLOTS: ReadonlyArray<WorkoutImageSlot> = ['start', 'end']

type WorkoutImagePickerProps = {
  startPreviewUrl: string | null
  endPreviewUrl: string | null
  onSelectFile: (slot: WorkoutImageSlot, file: File) => void
  onRemoveFile: (slot: WorkoutImageSlot) => void
  disabled?: boolean
}

export function WorkoutImagePicker({
  startPreviewUrl,
  endPreviewUrl,
  onSelectFile,
  onRemoveFile,
  disabled = false,
}: WorkoutImagePickerProps) {
  const [slotErrors, setSlotErrors] = useState<Partial<Record<WorkoutImageSlot, string>>>({})

  function handleFileChange(slot: WorkoutImageSlot, event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null
    event.target.value = ''

    if (!selectedFile) {
      return
    }

    const validationError = validateWorkoutImageFile(selectedFile)
    if (validationError) {
      setSlotErrors((previous) => ({ ...previous, [slot]: validationError }))
      return
    }

    setSlotErrors((previous) => ({ ...previous, [slot]: undefined }))
    onSelectFile(slot, selectedFile)
  }

  function handleRemove(slot: WorkoutImageSlot) {
    setSlotErrors((previous) => ({ ...previous, [slot]: undefined }))
    onRemoveFile(slot)
  }

  const previewUrls: Record<WorkoutImageSlot, string | null> = {
    start: startPreviewUrl,
    end: endPreviewUrl,
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        {IMAGE_SLOTS.map((slot) => {
          const label = getWorkoutImageSlotLabel(slot)
          const previewUrl = previewUrls[slot]
          const inputId = `create-exercise-image-${slot}`
          const error = slotErrors[slot]

          return (
            <div
              key={slot}
              className="flex flex-col gap-2.5 rounded-xl border border-divider bg-surface-2/60 p-3"
            >
              <span className="text-xs font-semibold text-white">{label}</span>

              <input
                id={inputId}
                type="file"
                accept={WORKOUT_IMAGE_ACCEPT}
                disabled={disabled}
                onChange={(event) => handleFileChange(slot, event)}
                className="peer sr-only"
              />

              {previewUrl ? (
                <>
                  <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-divider bg-surface">
                    <img
                      src={previewUrl}
                      alt={`Vista previa de ${label.toLowerCase()}`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <label
                      htmlFor={inputId}
                      className={`inline-flex items-center justify-center rounded-lg border border-line bg-surface px-2 py-1.5 text-center text-xs font-medium text-white transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-light ${
                        disabled
                          ? 'cursor-not-allowed opacity-50'
                          : 'cursor-pointer hover:border-accent-light hover:text-accent-light'
                      }`}
                    >
                      Cambiar
                    </label>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleRemove(slot)}
                      className="cursor-pointer rounded-lg border border-divider bg-surface px-2 py-1.5 text-xs font-medium text-danger transition-colors hover:border-danger/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Quitar
                    </button>
                  </div>
                </>
              ) : (
                <label
                  htmlFor={inputId}
                  className={`flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-surface/60 px-2 text-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-light ${
                    disabled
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
                  <span className="text-xs font-medium text-muted">Subir imagen</span>
                </label>
              )}

              {error && (
                <p role="alert" className="text-xs text-danger">
                  {error}
                </p>
              )}
            </div>
          )
        })}
      </div>

      <p className="text-xs text-muted">Opcional · Formatos JPEG, PNG o WebP (máx. 5 MB).</p>
    </div>
  )
}
