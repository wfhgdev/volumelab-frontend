import { FilterChip } from '@/components/atoms/FilterChip/FilterChip'

export interface FilterChipOption {
  id: number | null
  label: string
}

export interface FilterChipListProps {
  options: ReadonlyArray<FilterChipOption>
  selectedId: number | null
  onSelect: (id: number | null) => void
  ariaLabel: string
  className?: string
}

export function FilterChipList({
  options,
  selectedId,
  onSelect,
  ariaLabel,
  className = '',
}: FilterChipListProps) {
  const classes = [
    'flex items-center gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div role="group" aria-label={ariaLabel} className={classes}>
      {options.map((option) => (
        <FilterChip
          key={option.id === null ? 'all' : option.id}
          label={option.label}
          isActive={option.id === selectedId}
          onClick={() => onSelect(option.id)}
        />
      ))}
    </div>
  )
}
