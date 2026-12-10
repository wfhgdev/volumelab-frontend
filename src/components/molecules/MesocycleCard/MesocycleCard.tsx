import { Badge } from '@/components/atoms/Badge/Badge'
import { Card } from '@/components/atoms/Card/Card'
import type { Mesocycle } from '@/types/training'
import { formatSessionDate } from '@/utils/homeData'
import { getMesocycleStatusLabel } from '@/utils/sessionMetadata'

type MesocycleCardProps = { mesocycle: Mesocycle; onSelect: () => void }

export function MesocycleCard({ mesocycle, onSelect }: MesocycleCardProps) {
  return (
    <Card className="relative border-accent/20 transition-colors hover:border-accent/60">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words text-lg font-bold text-white">
          <button type="button" onClick={onSelect} aria-label={`Ver mesociclo: ${mesocycle.name}`} className="cursor-pointer text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent-light">
            {mesocycle.name}
          </button>
        </h2>
        <Badge>{getMesocycleStatusLabel(mesocycle.status)}</Badge>
      </div>
      <p className="mt-4 text-sm text-muted"><time dateTime={mesocycle.start_date}>{formatSessionDate(mesocycle.start_date)}</time> – <time dateTime={mesocycle.end_date}>{formatSessionDate(mesocycle.end_date)}</time></p>
      <p className="mt-3 text-sm font-medium text-accent-light">Ver semanas y sesiones</p>
    </Card>
  )
}
