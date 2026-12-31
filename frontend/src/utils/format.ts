import type { Driver } from '../types/f1'

export function fullName(driver: Driver) {
  return `${driver.forename} ${driver.surname}`
}

// "2026-03-08" becomes "8 March 2026".
export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// "2026-03-08" becomes "08 Mar".
export function formatShortDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  })
}

// The provider uses letters for cars without a normal finishing position.
const positionLabels: Record<string, string> = {
  R: 'RET',
  D: 'DSQ',
  E: 'EXC',
  W: 'WD',
  '-': '–',
}

export function formatPosition(positionText: string | null) {
  if (!positionText) return '–'
  return positionLabels[positionText] ?? positionText
}
