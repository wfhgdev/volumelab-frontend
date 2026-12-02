type RegisterWeightButtonProps = {
  onClick: () => void
}

export function RegisterWeightButton({ onClick }: RegisterWeightButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-full border border-accent-light bg-transparent px-4 py-3 text-xs font-medium tracking-[0.04em] text-accent-light transition-colors hover:bg-accent-light hover:text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light sm:text-sm"
    >
      + Registrar peso
    </button>
  )
}
