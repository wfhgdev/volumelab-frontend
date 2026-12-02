type SetCheckButtonProps = {
  checked: boolean
  disabled?: boolean
  ariaLabel: string
  title?: string
  className?: string
  onClick: () => void
}

export function SetCheckButton({
  checked,
  disabled = false,
  ariaLabel,
  title,
  className = '',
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
      className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[20px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-60 ${
        checked
          ? 'border-accent bg-accent text-on-accent'
          : 'border-line bg-transparent text-transparent hover:border-accent-light'
      } ${className}`.trim()}
    >
      <svg
        width="18"
        height="18"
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
