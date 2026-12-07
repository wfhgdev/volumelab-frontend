import {
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartTooltip } from '@/components/atoms/chartTooltip/ChartTooltip'

export type ChartPoint = {
  value: number | null
  label: string
  valueLabel?: string
}

type LineChartProps = {
  data?: ChartPoint[]
  height?: number
  yAxisTitle?: string
  ariaLabel?: string
  className?: string
  startAtZero?: boolean
}

const tickFormatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })

function formatTick(value: number): string {
  return tickFormatter.format(value)
}

function LineChartTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: ChartPoint }>
}) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  if (point.value === null || !Number.isFinite(point.value)) return null
  return (
    <ChartTooltip
      label={point.label}
      value={point.valueLabel ?? formatTick(point.value)}
    />
  )
}

export function LineChart({
  data = [],
  height = 220,
  yAxisTitle,
  ariaLabel = 'Gráfica de evolución',
  className = '',
  startAtZero = false,
}: LineChartProps) {
  return (
    <div className={`h-full w-full ${className}`} role="img" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height={height} minWidth={0} minHeight={0}>
        <RechartsLineChart
          data={data}
          margin={{ top: 12, right: 12, bottom: 8, left: 8 }}
        >
          <CartesianGrid stroke="var(--color-line)" strokeOpacity={0.45} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--color-muted)', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-line)' }}
            interval="preserveStartEnd"
            minTickGap={18}
          />
          <YAxis
            domain={startAtZero ? [0, 'auto'] : undefined}
            tickFormatter={formatTick}
            tick={{ fill: 'var(--color-muted)', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-line)' }}
            width={48}
            label={
              yAxisTitle
                ? {
                    value: yAxisTitle,
                    angle: -90,
                    position: 'insideLeft',
                    fill: 'var(--color-muted)',
                    fontSize:
                      yAxisTitle === 'kg' ||
                      yAxisTitle === 'Volumen' ||
                      yAxisTitle === 'Series' ||
                      yAxisTitle === 'Reps' ||
                      yAxisTitle === 'Tiempo (s)'
                        ? 12
                        : 11,
                    offset: 0,
                    dx:
                      yAxisTitle === 'kg' ||
                      yAxisTitle === 'Series' ||
                      yAxisTitle === 'Reps' ||
                      yAxisTitle === 'Tiempo (s)'
                        ? -1
                        : -6,
                  }
                : undefined
            }
          />
          <Tooltip content={<LineChartTooltip />} cursor={{ stroke: 'var(--color-line)' }} />
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--color-accent)"
            strokeWidth={3}
            connectNulls={false}
            dot={{ r: 4, fill: 'var(--color-surface)', stroke: 'var(--color-accent)', strokeWidth: 2 }}
            activeDot={{ r: 5, fill: 'var(--color-accent-light)', stroke: 'var(--color-accent)' }}
            isAnimationActive={false}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  )
}
