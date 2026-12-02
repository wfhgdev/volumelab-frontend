import { Card } from '@/components/atoms/card/Card'
import { LineChart, type ChartPoint } from '@/components/atoms/lineChart/LineChart'
import { SectionHeader } from '@/components/molecules/sectionHeader/SectionHeader'

const MOCK_DATA: ChartPoint[] = [
  { value: 68, label: 'Sem 1', valueLabel: '68% 1RM' },
  { value: 72, label: 'Sem 2', valueLabel: '72% 1RM' },
  { value: 70, label: 'Sem 3', valueLabel: '70% 1RM' },
  { value: 76, label: 'Sem 4', valueLabel: '76% 1RM' },
]

export function OneRmChartCard() {
  return (
    <Card className="h-full">
      <SectionHeader
        eyebrow="Evolución"
        title="Intensidad %1RM"
        description="Promedio semanal (vista previa con datos de ejemplo)."
        wrap
        action={
          <div className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-light">
            Preview
          </div>
        }
      />

      <div className="mt-5 h-64 w-full sm:h-72">
        <LineChart
          data={MOCK_DATA}
          height={288}
          yAxisTitle="%1RM"
          ariaLabel="Gráfica de intensidad %1RM semanal"
        />
      </div>

      <p className="mt-4 text-xs text-muted">
        Datos simulados para mostrar el diseño final de esta métrica.
      </p>
    </Card>
  )
}
