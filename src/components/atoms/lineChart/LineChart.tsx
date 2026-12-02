export type ChartPoint = {
  value: number
  label: string
  valueLabel?: string
}

type LineChartProps = {
  data: ChartPoint[]
  height?: number
  yAxisTitle?: string
  ariaLabel?: string
  className?: string
}

const WIDTH = 600
const MARGIN = { top: 18, right: 18, bottom: 52, left: 58 }

const tickFormatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })

function formatTick(value: number): string {
  return tickFormatter.format(value)
}

export function LineChart({
  data = [],
  height = 220,
  yAxisTitle,
  ariaLabel = 'Gráfica de evolución',
  className = '',
}: LineChartProps) {
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right
  const plotHeight = height - MARGIN.top - MARGIN.bottom
  const validData = data.filter((point) => Number.isFinite(point.value))
  const values = validData.map((point) => point.value)
  const minValue = values.length > 0 ? Math.min(...values) : 0
  const maxValue = values.length > 0 ? Math.max(...values) : 1
  const padding = (maxValue - minValue) * 0.15 || Math.max(maxValue * 0.1, 1)
  const lower = minValue - padding
  const upper = maxValue + padding
  const span = upper - lower || 1

  const coordinates = validData.map((point, index) => ({
    ...point,
    x:
      validData.length === 1
        ? MARGIN.left + plotWidth / 2
        : MARGIN.left + (index / (validData.length - 1)) * plotWidth,
    y: MARGIN.top + ((upper - point.value) / span) * plotHeight,
  }))

  const polyline = coordinates
    .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    .join(' ')
  const ticks = Array.from({ length: 5 }, (_, index) => upper - (index / 4) * span)
  const axisBottom = MARGIN.top + plotHeight

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      preserveAspectRatio="none"
      className={`h-full w-full text-accent ${className}`}
      role="img"
      aria-label={ariaLabel}
    >
      <g className="text-line" stroke="currentColor" strokeWidth={1} opacity={0.7}>
        {ticks.map((_, index) => {
          const y = MARGIN.top + (index / 4) * plotHeight
          return (
            <line
              key={`grid-${index}`}
              x1={MARGIN.left}
              x2={WIDTH - MARGIN.right}
              y1={y}
              y2={y}
            />
          )
        })}
        <line x1={MARGIN.left} x2={MARGIN.left} y1={MARGIN.top} y2={axisBottom} />
        <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={axisBottom} y2={axisBottom} />
      </g>

      <g className="text-muted" fill="currentColor">
        {ticks.map((tick, index) => {
          const y = MARGIN.top + (index / 4) * plotHeight
          return (
            <text
              key={`ytick-${index}`}
              x={MARGIN.left - 8}
              y={y}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={11}
            >
              {formatTick(tick)}
            </text>
          )
        })}

        {coordinates.map((point, index) => {
          const labelY = axisBottom + 18
          return (
            <text
              key={`xlabel-${index}`}
              x={point.x}
              y={labelY}
              textAnchor="end"
              fontSize={10}
              transform={`rotate(-35 ${point.x} ${labelY})`}
            >
              {point.label}
            </text>
          )
        })}

        {yAxisTitle && (
          <text
            x={14}
            y={MARGIN.top + plotHeight / 2}
            textAnchor="middle"
            fontSize={10}
            transform={`rotate(-90 14 ${MARGIN.top + plotHeight / 2})`}
          >
            {yAxisTitle}
          </text>
        )}
      </g>

      {coordinates.length > 1 && (
        <polyline
          points={polyline}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      )}

      {coordinates.map((point, index) => (
        <circle
          key={`point-${index}`}
          cx={point.x}
          cy={point.y}
          r={4}
          className="fill-surface"
          stroke="currentColor"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        >
          <title>{`${point.label}: ${point.valueLabel ?? formatTick(point.value)}`}</title>
        </circle>
      ))}
    </svg>
  )
}
