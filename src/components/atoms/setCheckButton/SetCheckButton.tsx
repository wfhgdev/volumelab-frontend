type SetCheckButtonProps = {
  checked: boolean
  disabled?: boolean
  ariaLabel: string
  title?: string
  onClick: () => void
}

export function SetCheckButton({
  checked,
  disabled = false,
  ariaLabel,
  title,
  onClick,
}: SetCheckButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      aria-label={ariaLabel}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-40 ${
        checked
          ? 'border-accent bg-accent text-on-accent'
          : 'border-line bg-surface-2 text-transparent hover:border-accent-light'
      }`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </button>
  )
}
