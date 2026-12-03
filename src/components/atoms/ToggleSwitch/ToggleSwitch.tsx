type ToggleSwitchProps = {
  id: string
  label: string
  description?: string
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
  className?: string
}

export function ToggleSwitch({
  id,
  label,
  description,
  checked,
  disabled = false,
  onChange,
  className = '',
}: ToggleSwitchProps) {
  const descriptionId = `${id}-description`

  return (
    <div className={`flex items-start justify-between gap-4 ${className}`.trim()}>
      <div className="min-w-0 flex-1">
        <label
          htmlFor={id}
          className={`block text-sm font-medium ${disabled ? 'text-disabled' : 'cursor-pointer text-white'}`}
        >
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="mt-1 text-xs leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? descriptionId : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-45 ${
          checked
            ? 'border-accent bg-accent'
            : 'border-line bg-surface-2'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-5 w-5 rounded-full transition-transform ${
            checked
              ? 'translate-x-5.5 bg-on-accent'
              : 'translate-x-1 bg-white'
          }`}
        />
      </button>
    </div>
  )
}
