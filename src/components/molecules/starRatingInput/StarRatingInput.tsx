import { useRef, type KeyboardEvent } from 'react'
import { StarIcon } from '@/components/atoms/starIcon/StarIcon'

type StarRatingInputProps = {
  value: number
  onRate: (rate: number) => void
  disabled?: boolean
  isSubmitting?: boolean
}

const STAR_VALUES = [1, 2, 3, 4, 5] as const

export function StarRatingInput({
  value,
  onRate,
  disabled = false,
  isSubmitting = false,
}: StarRatingInputProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])
  const isInteractiveDisabled = disabled || isSubmitting

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (isInteractiveDisabled) {
      return
    }
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      nextIndex = (index + 1) % STAR_VALUES.length
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      nextIndex = (index - 1 + STAR_VALUES.length) % STAR_VALUES.length
    }
    if (nextIndex !== null) {
      event.preventDefault()
      buttonRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Tu valoración del ejercicio"
      className="flex items-center gap-4"
    >
      {STAR_VALUES.map((star, index) => {
        const isFilled = star <= value
        const label = `Valorar con ${star} ${star === 1 ? 'estrella' : 'estrellas'}`

        return (
          <button
            key={star}
            ref={(element) => {
              buttonRefs.current[index] = element
            }}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={label}
            disabled={isInteractiveDisabled}
            onClick={() => onRate(star)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`rounded-sm text-accent transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-light ${
              isInteractiveDisabled
                ? 'cursor-not-allowed opacity-40'
                : 'cursor-pointer hover:scale-110'
            }`}
          >
            <StarIcon filled={isFilled} size={28} />
          </button>
        )
      })}
    </div>
  )
}
