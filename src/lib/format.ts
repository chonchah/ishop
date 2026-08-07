const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value)
}

export function formatQuantity(quantity: number, unit?: string): string {
  const value = quantity.toLocaleString('es-MX', { maximumFractionDigits: 4 })
  return `${value} ${unit || 'UN'}`
}

export function formatDate(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function todayISO(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60_000)
  return local.toISOString().slice(0, 10)
}
