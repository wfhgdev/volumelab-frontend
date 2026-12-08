export type PillOption<T extends string = string> = {
  id: T
  label: string
}

type PillToggleGroupProps<T extends string> = {
  options: ReadonlyArray<PillOption<T>>
  activeId: T
  onChange: (id: T) => void
  ariaLabel: string
  className?: string
}

export function PillToggleGroup<T extends string = string>({
  options,
  activeId,
  onChange,
  ariaLabel,
  className = '',
}: PillToggleGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex gap-2 ${className}`.trim()}
    >
      {options.map((option) => {
        const active = option.id === activeId
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={active}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light ${
              active
                ? 'bg-accent text-on-accent'
                : 'border border-line text-muted hover:border-accent-light hover:text-accent-light'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
