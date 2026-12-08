import { IconButton } from '@/components/atoms/IconButton/IconButton'

type DeleteButtonProps = { onClick: () => void; label: string; disabled?: boolean }

export function DeleteButton({ onClick, label, disabled = false }: DeleteButtonProps) {
  return (
    <IconButton variant="surface" size="md" ariaLabel={label} onClick={onClick} disabled={disabled} className="text-danger hover:text-danger">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6" />
      </svg>
    </IconButton>
  )
}
