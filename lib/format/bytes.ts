// Taille d'un fichier lisible : 1536 devient « 1.5 KB ».

const UNITS = ["B", "KB", "MB", "GB"]

export function formatBytes(bytes: number): string {
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit++
  }
  return `${value.toFixed(value < 10 && unit > 0 ? 1 : 0)} ${UNITS[unit]}`
}
