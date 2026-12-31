const THREE_DAYS = 3 * 24 * 60 * 60 * 1000

// OpenF1 and Jolpica number their races differently, so the date connects them.
// Practice is up to two days before the race, and a night race in America can start
// on the next day in UTC. Two race weekends are always further apart than this.
export function isSameWeekend(raceDate: string, sessionStart: string) {
  return Math.abs(Date.parse(raceDate) - Date.parse(sessionStart)) < THREE_DAYS
}
