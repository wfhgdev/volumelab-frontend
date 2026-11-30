type ExportDataButtonProps = {
  onClick: () => void
}

export function ExportDataButton({ onClick }: ExportDataButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-xl border border-line bg-surface-2 px-4 py-3 text-left text-sm font-medium text-accent-light transition-colors hover:border-accent-light hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
    >
      <span aria-hidden="true">⬇</span> Exportar datos (CSV)
    </button>
  )
}
