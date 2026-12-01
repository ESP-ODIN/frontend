// Types et formats partagés par les graphiques.

export type ChartSeries = {
  id: string
  label: string
  color: string
  values: number[]
}

export const CHART_SURFACE = "var(--ds-background-100)"
export const CHART_GRID = "var(--viz-grid)"

const dayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

export function formatDay(date: string): string {
  return dayFormatter.format(new Date(`${date}T00:00:00Z`))
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-US")
}

export function formatTick(value: number, max: number): string {
  if (max < 10_000) return formatNumber(value)
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}

export function xLabelIndices(length: number, count: number): number[] {
  if (length <= 1) return [0]
  const step = Math.max(1, Math.ceil((length - 1) / Math.max(1, count - 1)))
  const indices: number[] = []
  for (let i = length - 1; i >= 0; i -= step) indices.unshift(i)
  return indices
}
