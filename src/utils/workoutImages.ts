import type { AuthUser } from '@/types/auth'
import type { Workout, WorkoutImageSlot } from '@/types/catalog'
import type { WorkoutImageSelection } from '@/types/createExercise'

export const ALLOWED_WORKOUT_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

export const WORKOUT_IMAGE_ACCEPT = ALLOWED_WORKOUT_IMAGE_TYPES.join(',')
export const MAX_WORKOUT_IMAGE_SIZE_BYTES = 5 * 1024 * 1024

const ALLOWED_IMAGE_TYPE_SET = new Set<string>(ALLOWED_WORKOUT_IMAGE_TYPES)

const WORKOUT_IMAGE_SLOT_LABELS: Record<WorkoutImageSlot, string> = {
  start: 'Posición inicial',
  end: 'Posición final',
}

export type WorkoutImageFileLike = {
  type: string
  size: number
}

export function validateWorkoutImageFile(file: WorkoutImageFileLike): string | null {
  if (file.size <= 0) {
    return 'El archivo de imagen está vacío.'
  }
  if (!ALLOWED_IMAGE_TYPE_SET.has(file.type)) {
    return 'Formato de imagen no soportado. Usa JPEG, PNG o WebP.'
  }
  if (file.size > MAX_WORKOUT_IMAGE_SIZE_BYTES) {
    return 'La imagen supera el tamaño máximo permitido de 5 MB.'
  }
  return null
}

export function getWorkoutImageSlotLabel(slot: WorkoutImageSlot): string {
  return WORKOUT_IMAGE_SLOT_LABELS[slot]
}

export function canManageWorkoutImages(
  workout: Pick<Workout, 'created_by'>,
  user: Pick<AuthUser, 'id' | 'role'>,
): boolean {
  if (user.role === 'ADMIN') {
    return true
  }
  return workout.created_by !== null && workout.created_by === user.id
}

export function buildWorkoutImageFormData(files: {
  imageStart?: File | null
  imageEnd?: File | null
}): FormData {
  const formData = new FormData()
  if (files.imageStart) {
    formData.append('image_start', files.imageStart)
  }
  if (files.imageEnd) {
    formData.append('image_end', files.imageEnd)
  }
  return formData
}

export function hasPendingWorkoutImages(
  images: WorkoutImageSelection | null | undefined,
): boolean {
  return Boolean(images?.imageStart || images?.imageEnd)
}

export function removePendingWorkoutImageSlot(
  images: WorkoutImageSelection | null,
  slot: WorkoutImageSlot,
): WorkoutImageSelection | null {
  if (!images) {
    return null
  }
  const nextImages: WorkoutImageSelection =
    slot === 'start'
      ? { imageStart: null, imageEnd: images.imageEnd }
      : { imageStart: images.imageStart, imageEnd: null }

  return hasPendingWorkoutImages(nextImages) ? nextImages : null
}
