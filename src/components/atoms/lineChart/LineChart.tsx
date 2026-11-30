type LineChartProps = {
  points: string
  width?: number
  height?: number
  className?: string
}

export function LineChart({
  points,
  width = 600,
  height = 200,
  className = '',
}: LineChartProps) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={`h-full w-full text-accent ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points={points} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
