import { useMemo, useState } from 'react'
import { Card } from '@/components/atoms/card/Card'
import { LineChart, type ChartPoint } from '@/components/atoms/lineChart/LineChart'
import { SectionHeader } from '@/components/molecules/sectionHeader/SectionHeader'
import type { WeeklyOneRmPoint } from '@/utils/weeklyOneRm'

type OneRmExercise = {
  id: number
  name: string
}

type OneRmChartCardProps = {
  exercises: OneRmExercise[]
  dataByExercise: Map<number, WeeklyOneRmPoint[]>
}

const MAX_POINTS = 10
const numberFormatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })

function formatKg(value: number): string {
  return `${numberFormatter.format(value)} kg`
}

function normalizeText(value: string): string {
  return value.trim().toLocaleLowerCase('es')
}

export function OneRmChartCard({ exercises, dataByExercise }: OneRmChartCardProps) {
  const [query, setQuery] = useState('')
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  const resolvedExerciseId = useMemo(() => {
    if (exercises.length === 0) return null
    if (
      selectedExerciseId !== null &&
      exercises.some((exercise) => exercise.id === selectedExerciseId)
    ) {
      return selectedExerciseId
    }
    return exercises[0].id
  }, [exercises, selectedExerciseId])

  const selectedExercise = useMemo(
    () => exercises.find((exercise) => exercise.id === resolvedExerciseId) ?? null,
    [exercises, resolvedExerciseId],
  )

  const filteredExercises = useMemo(() => {
    const normalizedQuery = normalizeText(query)
    if (!normalizedQuery) return exercises

    return exercises
      .filter((exercise) => normalizeText(exercise.name).includes(normalizedQuery))
      .sort((first, second) => {
        const firstName = normalizeText(first.name)
        const secondName = normalizeText(second.name)
        const firstStarts = firstName.startsWith(normalizedQuery) ? 0 : 1
        const secondStarts = secondName.startsWith(normalizedQuery) ? 0 : 1
        if (firstStarts !== secondStarts) return firstStarts - secondStarts
        return firstName.localeCompare(secondName, 'es')
      })
  }, [exercises, query])

  const entries = selectedExercise ? (dataByExercise.get(selectedExercise.id) ?? []) : []
  const visibleEntries = entries.slice(-MAX_POINTS)
  const lastValue = visibleEntries[visibleEntries.length - 1]?.value ?? null

  const chartData: ChartPoint[] =
    visibleEntries.length > 0
      ? visibleEntries.map((entry, index) => ({
          value: entry.value,
          label: `Semana ${index + 1}`,
          valueLabel: formatKg(entry.value),
        }))
      : Array.from({ length: 4 }, (_, index) => ({
          value: 0,
          label: `Semana ${index + 1}`,
          valueLabel: formatKg(0),
        }))

  function handleQueryChange(value: string) {
    setQuery(value)
    setIsOpen(true)

    const normalizedQuery = normalizeText(value)
    const exactMatch = exercises.find(
      (exercise) => normalizeText(exercise.name) === normalizedQuery,
    )
    if (exactMatch) setSelectedExerciseId(exactMatch.id)
  }

  function handleSelectExercise(exercise: OneRmExercise) {
    setSelectedExerciseId(exercise.id)
    setQuery(exercise.name)
    setIsOpen(false)
  }

  return (
    <Card className="h-full">
      <SectionHeader
        eyebrow="Evolución"
        title="1RM estimado"
        description="Promedio semanal por ejercicio."
        wrap
        gap="lg"
      />

      <div className="relative mt-4">
        <label htmlFor="one-rm-exercise" className="mb-2 block text-xs font-medium text-muted">
          Ejercicio
        </label>
        <input
          id="one-rm-exercise"
          type="text"
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setIsOpen(false)
          }}
          placeholder={selectedExercise?.name ?? 'Buscar ejercicio'}
          autoComplete="off"
          className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-white placeholder:text-muted focus:border-accent-light focus:outline-none"
        />

        {isOpen && filteredExercises.length > 0 && (
          <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-line bg-surface py-1 shadow-lg">
            {filteredExercises.map((exercise) => {
              const isSelected = exercise.id === resolvedExerciseId
              return (
                <li key={exercise.id}>
                  <button
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault()
                      handleSelectExercise(exercise)
                    }}
                    className={`w-full px-3 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? 'bg-accent-soft text-accent-light'
                        : 'text-white hover:bg-surface-2'
                    }`}
                  >
                    {exercise.name}
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {isOpen && query.trim().length > 0 && filteredExercises.length === 0 && (
          <div className="absolute z-20 mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-muted shadow-lg">
            No se encontraron ejercicios.
          </div>
        )}

        {selectedExercise && (
          <p className="mt-2 text-xs text-muted">
            Mostrando: <span className="text-white">{selectedExercise.name}</span>
          </p>
        )}
      </div>

      <div className="mt-4 h-56 w-full sm:h-64">
        <LineChart
          data={chartData}
          height={220}
          yAxisTitle="kg"
          ariaLabel={`1RM estimado semanal de ${selectedExercise?.name ?? 'ejercicio'}`}
          startAtZero
        />
      </div>

      <p className="mt-3 text-xs text-muted">
        {lastValue !== null ? (
          <>
            Última semana:{' '}
            <span className="font-semibold text-accent-light">{formatKg(lastValue)}</span>
          </>
        ) : exercises.length === 0 ? (
          'Aún no hay datos de 1RM. Registra series dinámicas con peso y repeticiones.'
        ) : (
          'Sin datos de 1RM para este ejercicio todavía. Se muestra una gráfica base.'
        )}
      </p>
    </Card>
  )
}
