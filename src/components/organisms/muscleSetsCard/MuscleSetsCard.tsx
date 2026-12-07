import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '@/components/atoms/card/Card'
import { ChartTooltip } from '@/components/atoms/chartTooltip/ChartTooltip'
import { LineChart, type ChartPoint } from '@/components/atoms/lineChart/LineChart'
import { PillToggleGroup } from '@/components/molecules/PillToggleGroup/PillToggleGroup'
import { SectionHeader } from '@/components/molecules/sectionHeader/SectionHeader'
import { normalizeSearchText } from '@/utils/catalogSearch'
import { buildEmptyChartPoints } from '@/utils/periods'

type ViewMode = 'muscle' | 'exercise' | 'reps'
type Period = 'day' | 'week'

type MusclePoint = { muscle: string; sets: number }
type ExerciseOption = { id: number; name: string; type: 'DINAMICO' | 'ISOMETRICO' }
type WeeklyPoint = { label: string; value: number }

type MuscleSetsCardProps = {
  exercises: ExerciseOption[]
  weeklySetsByExercise: Map<number, WeeklyPoint[]>
  dailySetsByExercise: Map<number, WeeklyPoint[]>
  weeklyRepsByExercise: Map<number, WeeklyPoint[]>
  dailyRepsByExercise: Map<number, WeeklyPoint[]>
  weeklyDurationByExercise: Map<number, WeeklyPoint[]>
  dailyDurationByExercise: Map<number, WeeklyPoint[]>
  weeklyMuscleGroupSets: MusclePoint[]
  dailyMuscleGroupSets: MusclePoint[]
  muscleWeekRangeLabel: string
  muscleDayRangeLabel: string
}

const MAX_POINTS = 14

const VIEW_OPTIONS: ReadonlyArray<{ id: ViewMode; label: string }> = [
  { id: 'muscle', label: 'Por grupo muscular' },
  { id: 'exercise', label: 'Por ejercicio' },
  { id: 'reps', label: 'Por repeticiones' },
]

const PERIOD_OPTIONS: ReadonlyArray<{ id: Period; label: string }> = [
  { id: 'week', label: 'Semana' },
  { id: 'day', label: 'Día' },
]

const numberFormatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 })
function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

const AXIS_LABEL_MAX_LINE = 11

type MuscleAxisTickProps = {
  x?: number
  y?: number
  payload?: { value?: string | number }
}

function splitAxisLabel(label: string): string[] {
  const lines: string[] = []
  let current = ''

  for (const word of label.split(' ')) {
    if (!current) {
      current = word
    } else if (`${current} ${word}`.length <= AXIS_LABEL_MAX_LINE) {
      current = `${current} ${word}`
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)

  return lines.flatMap((line) => {
    if (line.length <= AXIS_LABEL_MAX_LINE) return [line]
    const chunks: string[] = []
    for (let index = 0; index < line.length; index += AXIS_LABEL_MAX_LINE) {
      chunks.push(line.slice(index, index + AXIS_LABEL_MAX_LINE))
    }
    return chunks
  })
}

function MuscleAxisTick({ x = 0, y = 0, payload }: MuscleAxisTickProps) {
  const lines = splitAxisLabel(String(payload?.value ?? ''))

  return (
    <text x={x} y={y} dy={12} textAnchor="middle" fill="var(--color-muted)" fontSize={10}>
      {lines.map((line, index) => (
        <tspan key={`${line}-${index}`} x={x} dy={index === 0 ? 0 : 12}>
          {line}
        </tspan>
      ))}
    </text>
  )
}

function MuscleTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: MusclePoint }>
}) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return <ChartTooltip label={point.muscle} value={`${point.sets} series`} />
}

export function MuscleSetsCard({
  exercises,
  weeklySetsByExercise,
  dailySetsByExercise,
  weeklyRepsByExercise,
  dailyRepsByExercise,
  weeklyDurationByExercise,
  dailyDurationByExercise,
  weeklyMuscleGroupSets,
  dailyMuscleGroupSets,
  muscleWeekRangeLabel,
  muscleDayRangeLabel,
}: MuscleSetsCardProps) {
  const [mode, setMode] = useState<ViewMode>('muscle')
  const [period, setPeriod] = useState<Period>('week')
  const [query, setQuery] = useState('')
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  const resolvedExerciseId = useMemo(() => {
    if (exercises.length === 0) return null
    if (selectedExerciseId !== null && exercises.some((exercise) => exercise.id === selectedExerciseId)) {
      return selectedExerciseId
    }
    return exercises[0].id
  }, [exercises, selectedExerciseId])

  const selectedExercise = useMemo(
    () => exercises.find((exercise) => exercise.id === resolvedExerciseId) ?? null,
    [exercises, resolvedExerciseId],
  )

  const filteredExercises = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query)
    if (!normalizedQuery) return exercises
    return exercises
      .filter((exercise) => normalizeSearchText(exercise.name).includes(normalizedQuery))
      .sort((first, second) => {
        const firstName = normalizeSearchText(first.name)
        const secondName = normalizeSearchText(second.name)
        const firstStarts = firstName.startsWith(normalizedQuery) ? 0 : 1
        const secondStarts = secondName.startsWith(normalizedQuery) ? 0 : 1
        if (firstStarts !== secondStarts) return firstStarts - secondStarts
        return firstName.localeCompare(secondName, 'es')
      })
  }, [exercises, query])

  const isExerciseMode = mode === 'exercise' || mode === 'reps'
  const isIsometricSelected = selectedExercise?.type === 'ISOMETRICO'

  const activeDataByExercise = useMemo(() => {
    if (mode === 'exercise') return period === 'day' ? dailySetsByExercise : weeklySetsByExercise
    if (mode === 'reps') {
      if (isIsometricSelected) return period === 'day' ? dailyDurationByExercise : weeklyDurationByExercise
      return period === 'day' ? dailyRepsByExercise : weeklyRepsByExercise
    }
    return weeklySetsByExercise
  }, [mode, period, isIsometricSelected, dailySetsByExercise, weeklySetsByExercise, dailyDurationByExercise, weeklyDurationByExercise, dailyRepsByExercise, weeklyRepsByExercise])

  const entries = selectedExercise ? (activeDataByExercise.get(selectedExercise.id) ?? []) : []
  const visibleEntries = entries.slice(-MAX_POINTS)
  const lastValue = visibleEntries[visibleEntries.length - 1]?.value ?? null

  const unitLabel = mode === 'reps' ? (isIsometricSelected ? 'segundos' : 'repeticiones') : 'series'
  const unitSingular = mode === 'reps' ? (isIsometricSelected ? 'segundo' : 'repetición') : 'serie'
  const yAxisTitle = mode === 'reps' ? (isIsometricSelected ? 'Tiempo (s)' : 'Reps') : 'Series'

  const chartData: ChartPoint[] =
    visibleEntries.length > 0
      ? visibleEntries.map((entry) => ({
          value: entry.value,
          label: entry.label,
          valueLabel: `${formatNumber(entry.value)} ${entry.value === 1 ? unitSingular : unitLabel}`,
        }))
      : buildEmptyChartPoints(period, `0 ${unitLabel}`)

  function handleQueryChange(value: string) {
    setQuery(value)
    setIsOpen(true)
    const normalizedQuery = normalizeSearchText(value)
    const exactMatch = exercises.find(
      (exercise) => normalizeSearchText(exercise.name) === normalizedQuery,
    )
    if (exactMatch) setSelectedExerciseId(exactMatch.id)
  }

  function handleFocus() {
    // Al reabrir con el nombre del ejercicio ya seleccionado, limpiamos el
    // texto para que el desplegable vuelva a mostrar todos los ejercicios.
    if (selectedExercise && normalizeSearchText(query) === normalizeSearchText(selectedExercise.name)) {
      setQuery('')
    }
    setIsOpen(true)
  }

  function handleSelectExercise(exercise: ExerciseOption) {
    setSelectedExerciseId(exercise.id)
    setQuery(exercise.name)
    setIsOpen(false)
  }

  const muscleGroupSets = period === 'day' ? dailyMuscleGroupSets : weeklyMuscleGroupSets
  const muscleRangeLabel = period === 'day' ? muscleDayRangeLabel : muscleWeekRangeLabel

  const description =
    mode === 'muscle'
      ? 'Músculos más usados en el periodo seleccionado (top 5).'
      : mode === 'exercise'
        ? `Series completadas por ${period === 'day' ? 'día' : 'semana'} para un ejercicio.`
        : `Total por ${period === 'day' ? 'día' : 'semana'} (repeticiones, o tiempo total si el ejercicio es isométrico).`

  return (
    <Card className="h-full">
      <SectionHeader
        eyebrow="Distribución"
        title="Series por músculo"
        description={description}
        wrap
        gap="lg"
      />

      <PillToggleGroup<ViewMode>
        options={VIEW_OPTIONS}
        activeId={mode}
        onChange={setMode}
        ariaLabel="Ver series por grupo muscular, por ejercicio o por repeticiones"
        className="mt-4"
      />

      {!isExerciseMode ? (
        <>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs text-muted">{muscleRangeLabel}</p>
            <PillToggleGroup<Period>
              options={PERIOD_OPTIONS}
              activeId={period}
              onChange={setPeriod}
              ariaLabel="Filtrar músculos por día o semana"
            />
          </div>

          <div className="mt-4 h-64 w-full sm:h-72">
            {muscleGroupSets.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={muscleGroupSets} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                  <CartesianGrid stroke="var(--color-line)" strokeOpacity={0.45} vertical={false} />
                  <XAxis
                    dataKey="muscle"
                    tick={<MuscleAxisTick />}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--color-line)' }}
                    interval={0}
                    height={56}
                    tickMargin={6}
                    padding={{ left: 24, right: 24 }}
                  />
                  <YAxis tick={{ fill: 'var(--color-muted)', fontSize: 11 }} tickLine={false} axisLine={{ stroke: 'var(--color-line)' }} width={32} allowDecimals={false} />
                  <Tooltip content={<MuscleTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  <Bar dataKey="sets" fill="var(--color-accent)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="flex h-full items-center justify-center px-4 text-center text-sm text-muted">
                {period === 'day'
                  ? 'Sin series completadas hoy para mostrar por grupo muscular.'
                  : 'Sin series completadas en la última semana para mostrar por grupo muscular.'}
              </p>
            )}
          </div>
          <p className="mt-4 text-xs text-muted">
            {muscleGroupSets.length > 0
              ? `Top 5 músculos más usados · ${muscleRangeLabel.toLowerCase()}.`
              : period === 'day'
                ? 'Cuando registres series hoy, verás aquí los músculos usados.'
                : 'Cuando registres series esta semana, verás aquí los músculos usados.'}
          </p>
        </>
      ) : (
        <>
          <div className="relative mt-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <label htmlFor="muscle-sets-exercise" className="block text-xs font-medium text-muted">
                Ejercicio
              </label>
              <PillToggleGroup<Period>
                options={PERIOD_OPTIONS}
                activeId={period}
                onChange={setPeriod}
                ariaLabel="Filtrar por día o semana"
              />
            </div>
            <input
              id="muscle-sets-exercise"
              type="text"
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
              onFocus={handleFocus}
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
                          isSelected ? 'bg-accent-soft text-accent-light' : 'text-white hover:bg-surface-2'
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
                {mode === 'reps' && (
                  <span className="text-muted">
                    {' '}
                    · {isIsometricSelected ? 'isométrico (tiempo total)' : 'dinámico (repeticiones totales)'}
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="mt-4 h-56 w-full sm:h-64">
            <LineChart
              data={chartData}
              height={220}
              yAxisTitle={yAxisTitle}
              ariaLabel={`${mode === 'reps' ? (isIsometricSelected ? 'Tiempo' : 'Repeticiones') : 'Series'} ${period === 'day' ? 'diarias' : 'semanales'} de ${selectedExercise?.name ?? 'ejercicio'}`}
              startAtZero
            />
          </div>

          <p className="mt-3 text-xs text-muted">
            {lastValue !== null ? (
              <>
                {period === 'day' ? 'Último día:' : 'Última semana:'}{' '}
                <span className="font-semibold text-accent-light">{formatNumber(lastValue)}</span>{' '}
                {lastValue === 1 ? unitSingular : unitLabel}
              </>
            ) : exercises.length === 0 ? (
              `Aún no hay datos de ${unitLabel}. Registra series completadas para verlas aquí.`
            ) : (
              `Sin datos de ${unitLabel} para este ejercicio todavía. Se muestra una gráfica base.`
            )}
          </p>
        </>
      )}
    </Card>
  )
}
