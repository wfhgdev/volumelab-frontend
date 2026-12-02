import { MuscleRow } from '@/components/molecules/muscleRow/MuscleRow'
import type { MuscleBreakdownItem } from '@/types/exerciseDetail'

type MuscleBreakdownCardProps = {
  muscles: MuscleBreakdownItem[]
}

export function MuscleBreakdownCard({ muscles }: MuscleBreakdownCardProps) {
  return (
    <section className="rounded-2xl border border-divider bg-surface p-5">
      <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
        MÚSCULOS IMPLICADOS
      </h2>
      {muscles.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Sin músculos asociados</p>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          {muscles.map((muscle) => (
            <MuscleRow key={muscle.muscleGroupId} item={muscle} />
          ))}
        </div>
      )}
    </section>
  )
}
