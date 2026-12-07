import type { Period, YearMonth } from "./types.ts"

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

/** "2021-08" → "Aug 2021" */
export function formatYearMonth(value: YearMonth): string {
  const [year, month] = value.split("-").map(Number)
  return `${MONTHS[month - 1]} ${year}`
}

/** See {@link Period} for the shapes. */
export function formatPeriod(period: Period): string {
  if (period.text) return period.text
  const end = period.end === null ? "Present" : formatYearMonth(period.end)
  if (period.expected) return `Est. ${end}`
  if (!period.start) return end
  return `${formatYearMonth(period.start)} - ${end}`
}

/** Just the years: "2012 - Present", "2016 - 2021", "2025". */
export function formatYears(period: Period): string {
  if (period.text) return period.text
  const end = period.end === null ? "Present" : period.end.slice(0, 4)
  const start = period.start?.slice(0, 4)
  if (!start || start === end) return end
  return `${start} - ${end}`
}
