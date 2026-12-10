import { TrashIcon } from '@/components/atoms/TrashIcon/TrashIcon'

type DeleteAccountButtonProps = {
  onClick: () => void
  disabled?: boolean
}

export function DeleteAccountButton({ onClick, disabled }: DeleteAccountButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-danger bg-transparent px-4 py-2 text-center text-sm font-medium text-danger transition-colors enabled:hover:bg-danger enabled:hover:text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:opacity-60"
    >
      <TrashIcon />
      Eliminar cuenta
    </button>
  )
}
