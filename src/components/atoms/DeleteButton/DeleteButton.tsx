import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { TrashIcon } from '@/components/atoms/TrashIcon/TrashIcon'

type DeleteButtonProps = { onClick: () => void; label: string; disabled?: boolean }

export function DeleteButton({ onClick, label, disabled = false }: DeleteButtonProps) {
  return (
    <IconButton variant="surface" size="md" ariaLabel={label} onClick={onClick} disabled={disabled} className="text-danger hover:text-danger">
      <TrashIcon />
    </IconButton>
  )
}
