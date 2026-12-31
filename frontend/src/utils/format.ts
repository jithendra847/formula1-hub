import type { Driver } from '../types/f1'
import type { SessionDriver } from '../types/openf1'

export function fullName(driver: Driver) {
  return `${driver.forename} ${driver.surname}`
}

// The same for a driver from OpenF1.
export function driverName(driver: SessionDriver) {
  return `${driver.first_name} ${driver.last_name}`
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

// "2027-03-14T15:00:00Z" becomes "Sun 14 Mar, 20:30" for a visitor in India.
export function formatSessionTime(time: string) {
  const date = new Date(time)
  const day = date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
  return `${day.replace(',', '')}, ${formatClock(time)}`
}

// The hour and minute in the visitor's time zone, such as "20:30".
export function formatClock(time: string) {
  return new Date(time).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

// 86.381 becomes "1:26.381" and 5256.635 becomes "1:27:36.635".
export function formatTime(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor(totalSeconds / 60) % 60
  const seconds = (totalSeconds % 60).toFixed(3).padStart(6, '0')

  if (hours === 0) return `${minutes}:${seconds}`
  return `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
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

// 23.638 becomes "23.6 s" and 1937 becomes "32 min".
export function formatDuration(seconds: number | null) {
  if (seconds === null) return ''
  if (seconds < 60) return `${seconds.toFixed(1)} s`
  return `${Math.round(seconds / 60)} min`
}
