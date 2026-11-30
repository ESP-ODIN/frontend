// Mise en forme des compteurs (1200 devient 1.2k).

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
})

export function formatCompactCount(value: number): string {
  return compact.format(value).toLowerCase()
}

export function formatOptionalCount(
  value: number | undefined,
  fallback = "—"
): string {
  return value === undefined ? fallback : formatCompactCount(value)
}
