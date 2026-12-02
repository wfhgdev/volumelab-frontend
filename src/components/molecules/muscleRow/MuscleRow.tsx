import { ProgressBar } from '@/components/atoms/progressBar/ProgressBar'
import type { MuscleBreakdownItem } from '@/types/exerciseDetail'
import { getMuscleRoleLabel } from '@/utils/exerciseDetail'

type MuscleRowProps = {
  item: MuscleBreakdownItem
}

export function MuscleRow({ item }: MuscleRowProps) {
  const roleLabel = getMuscleRoleLabel(item.role)
  const roleText = `${roleLabel} · ${item.weighing}%`

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-white">{item.name}</span>
        <span className="shrink-0 text-xs text-muted">{roleText}</span>
      </div>
      <ProgressBar value={item.weighing} label={`${item.name}: ${roleText}`} />
    </div>
  )
}
