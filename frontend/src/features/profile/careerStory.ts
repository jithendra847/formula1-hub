import type { Career } from '../../types/f1'

// Two sentences about the career of a driver or the history of a team.
export function careerStory(name: string, career: Career) {
  const races = career.races === 1 ? 'one race' : `${career.races} races`
  const start = `${name} took part in ${races}.`

  // The best place in the championship, and with the same place the most wins.
  const [best] = career.seasons
    .filter((season) => season.position !== null)
    .toSorted((a, b) => a.position! - b.position! || b.wins - a.wins)
  if (!best) return start

  const place = career.championship_years.includes(best.year)
    ? 'world champion'
    : `place ${best.position} in the championship`
  const wins = best.wins === 1 ? ' with one win' : ` with ${best.wins} wins`

  return `${start} The best season was ${best.year}: ${place}${best.wins > 0 ? wins : ''}.`
}
