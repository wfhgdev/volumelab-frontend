import { useState } from 'react'
import { ExerciseTypeIcon } from '@/components/atoms/ExerciseTypeIcon/ExerciseTypeIcon'
import type { ExerciseType } from '@/types/catalog'

export type ExerciseThumbnailProps = {
  imageUrl: string | null | undefined
  exerciseName: string
  exerciseType: ExerciseType
  className?: string
}

export function ExerciseThumbnail({
  imageUrl,
  exerciseName,
  exerciseType,
  className = '',
}: ExerciseThumbnailProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const trimmedUrl = imageUrl?.trim() || null
  const shouldRenderImage = Boolean(trimmedUrl && failedUrl !== trimmedUrl)

  return (
    <span
      className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-2 ${className}`.trim()}
    >
      {shouldRenderImage && trimmedUrl ? (
        <img
          src={trimmedUrl}
          alt={`Posición inicial de ${exerciseName}`}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(trimmedUrl)}
          className="h-full w-full object-contain"
        />
      ) : (
        <ExerciseTypeIcon type={exerciseType} />
      )}
    </span>
  )
}
