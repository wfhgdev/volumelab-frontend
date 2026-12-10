type TabButtonProps = {
  active: boolean
  label: string
  onClick?: () => void
}

export function TabButton({ active, label, onClick }: TabButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex-1 whitespace-nowrap rounded-full px-2 py-2 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light sm:px-4 sm:text-sm ${
        active
          ? 'bg-accent text-on-accent'
          : 'text-accent-light hover:bg-surface-2'
      }`}
    >
      {label}
    </button>
  )
}
