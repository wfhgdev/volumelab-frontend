type ChartTooltipProps = {
  label: string
  value: string
}

export function ChartTooltip({ label, value }: ChartTooltipProps) {
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs text-white shadow-lg">
      <p className="text-muted">{label}</p>
      <p className="font-semibold text-accent-light">{value}</p>
    </div>
  )
}
