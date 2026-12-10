import { Button } from '@/components/atoms/Button/Button'
import { QuotaCounter } from '@/components/atoms/QuotaCounter/QuotaCounter'

export type CatalogFooterProps = {
  onCreateClick: () => void
  publicCount: number
  publicLimit: number
  createLabel?: string
  quotaLabel?: string
  isLimitReached?: boolean
  className?: string
}

export function CatalogFooter({
  onCreateClick,
  publicCount,
  publicLimit,
  createLabel = '+ Crear ejercicio',
  quotaLabel = 'públicos',
  isLimitReached = false,
  className = '',
}: CatalogFooterProps) {
  return (
    <div className={`flex items-center gap-4 ${className}`.trim()}>
      <div className="flex-1">
        <Button
          type="button"
          onClick={onCreateClick}
          disabled={isLimitReached}
          className="cursor-pointer text-base font-semibold tracking-normal disabled:cursor-not-allowed"
        >
          {createLabel}
        </Button>
      </div>
      <QuotaCounter
        current={publicCount}
        max={publicLimit}
        label={quotaLabel}
      />
    </div>
  )
}
