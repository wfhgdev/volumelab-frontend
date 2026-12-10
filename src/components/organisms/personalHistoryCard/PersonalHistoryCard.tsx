import { PersonalBestDisplay } from '@/components/molecules/PersonalBestDisplay/PersonalBestDisplay'
import type { ExerciseType } from '@/types/catalog'
import type { PersonalBestRecord } from '@/types/exerciseDetail'

type PersonalHistoryCardProps = {
  personalBest: PersonalBestRecord | null
  exerciseType: ExerciseType
}

export function PersonalHistoryCard({
  personalBest,
  exerciseType,
}: PersonalHistoryCardProps) {
  return (
    <section className="rounded-2xl border border-divider bg-surface p-5">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
        HISTORIAL PERSONAL
      </h2>
      <PersonalBestDisplay personalBest={personalBest} exerciseType={exerciseType} />
    </section>
  )
}
