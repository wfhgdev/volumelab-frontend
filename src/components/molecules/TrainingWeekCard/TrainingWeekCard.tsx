import { Badge } from '@/components/atoms/Badge/Badge'
import { Card } from '@/components/atoms/Card/Card'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import type { Mesocycle, TrainingWeek } from '@/types/training'
import { formatSessionDateEs } from '@/utils/activeSession'
import { getMesocycleStatusLabel } from '@/utils/sessionMetadata'
import { getWeekStatusLabel } from '@/utils/trainingWeeks'

type TrainingWeekCardProps = {
  week: TrainingWeek
  mesocycle?: Mesocycle
  todayIso: string
  isDeleting?: boolean
  onEdit: (week: TrainingWeek) => void
  onDelete: (week: TrainingWeek) => void
}

export function TrainingWeekCard({
  week,
  mesocycle,
  todayIso,
  isDeleting = false,
  onEdit,
  onDelete,
}: TrainingWeekCardProps) {
  const statusLabel = getWeekStatusLabel(week, todayIso)
  const mesocycleText = mesocycle
    ? `${mesocycle.name} · ${getMesocycleStatusLabel(mesocycle.status)}`
    : `Mesociclo #${week.mesocycle_id}`

  return (
    <Card className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-white">
            Semana {week.week_order}
          </h2>
          <Badge>{statusLabel}</Badge>
        </div>

        <p className="mt-1.5 truncate text-sm font-medium text-accent-light">
          {mesocycleText}
        </p>

        <p className="mt-1 text-xs text-muted">
          {formatSessionDateEs(week.start_date)} – {formatSessionDateEs(week.end_date)}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <IconButton
          variant="surface"
          size="sm"
          ariaLabel={`Editar semana ${week.week_order}`}
          disabled={isDeleting}
          onClick={() => onEdit(week)}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
          </svg>
        </IconButton>

        <IconButton
          variant="surface"
          size="sm"
          ariaLabel={`Eliminar semana ${week.week_order}`}
          disabled={isDeleting}
          onClick={() => onDelete(week)}
          className="text-danger hover:text-danger"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </IconButton>
      </div>
    </Card>
  )
}
