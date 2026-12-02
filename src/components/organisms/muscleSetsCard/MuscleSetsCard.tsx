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
import { SectionHeader } from '@/components/molecules/sectionHeader/SectionHeader'

type MusclePoint = {
  muscle: string
  sets: number
}

const MOCK_DATA: MusclePoint[] = [
  { muscle: 'Pecho', sets: 14 },
  { muscle: 'Espalda', sets: 16 },
  { muscle: 'Piernas', sets: 18 },
  { muscle: 'Hombros', sets: 10 },
  { muscle: 'Brazos', sets: 9 },
]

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

export function MuscleSetsCard() {
  return (
    <Card className="h-full">
      <SectionHeader
        eyebrow="Distribución"
        title="Series por músculo"
        description="Volumen semanal por grupo muscular (vista previa con datos de ejemplo)."
        wrap
        action={
          <div className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-light">
            Preview
          </div>
        }
      />

      <div className="mt-5 h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <BarChart data={MOCK_DATA} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
            <CartesianGrid stroke="var(--color-line)" strokeOpacity={0.45} vertical={false} />
            <XAxis
              dataKey="muscle"
              tick={{ fill: 'var(--color-muted)', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--color-line)' }}
            />
            <YAxis
              tick={{ fill: 'var(--color-muted)', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--color-line)' }}
              width={32}
            />
            <Tooltip content={<MuscleTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
            <Bar dataKey="sets" fill="var(--color-accent)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-4 text-xs text-muted">
        Datos simulados para mostrar el diseño final de esta métrica.
      </p>
    </Card>
  )
}