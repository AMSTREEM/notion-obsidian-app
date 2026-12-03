export function localDateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function localMonthKey(date: Date = new Date()): string {
  return localDateKey(date).slice(0, 7)
}

export function studyDurationMinutes(start: string, end: string): number {
  const parse = (value: string) => {
    if (!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(value)) return null
    const [hours, minutes] = value.split(':').map(Number)
    return hours * 60 + minutes
  }
  const startMinutes = parse(start)
  const endMinutes = parse(end)
  if (startMinutes === null || endMinutes === null || startMinutes === endMinutes) return 0
  return endMinutes > startMinutes ? endMinutes - startMinutes : 1440 - startMinutes + endMinutes
}
