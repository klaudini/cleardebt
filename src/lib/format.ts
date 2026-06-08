/**
 * Formats a number as Chilean Peso currency.
 * Example: 1234567 → "$1.234.567"
 */
export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Formats a date string (YYYY-MM-DD or ISO) to a localized Chilean date.
 * Example: "2024-03-15" → "15 de marzo de 2024"
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + (dateStr.length === 10 ? 'T12:00:00' : ''))
  return date.toLocaleDateString('es-CL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Returns the ordinal suffix label for a day number.
 * Example: 1 → "1°", 15 → "15°"
 */
export function formatDueDay(day: number): string {
  return `${day} de cada mes`
}
