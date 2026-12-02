import { useRef, type KeyboardEvent } from 'react'

export type SegmentedOption<T extends string = string> = {
  id: T
  label: string
}

type SegmentedControlProps<T extends string = string> = {
  options: ReadonlyArray<SegmentedOption<T>>
  activeId: T
  onChange: (id: T) => void
  ariaLabel: string
  disabled?: boolean
  className?: string
}

export function SegmentedControl<T extends string = string>({
  options,
  activeId,
  onChange,
  ariaLabel,
  disabled = false,
  className = '',
}: SegmentedControlProps<T>) {
  const listRef = useRef<HTMLDivElement>(null)
  const hasMatch = options.some((option) => option.id === activeId)

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    if (disabled || options.length === 0) {
      return
    }

    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % options.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + options.length) % options.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = options.length - 1
    }

    if (nextIndex === null) {
      return
    }

    event.preventDefault()
    onChange(options[nextIndex].id)
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    buttons?.[nextIndex]?.focus()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`flex w-full rounded-3xl bg-surface p-1 ${className}`.trim()}
    >
      {options.map((option, index) => {
        const isActive = option.id === activeId
        const isFocusable = isActive || (!hasMatch && index === 0)

        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isFocusable ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`flex h-10 flex-1 cursor-pointer items-center justify-center rounded-[20px] px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-50 ${
              isActive
                ? 'bg-accent text-on-accent'
                : 'bg-transparent text-muted hover:text-white'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
