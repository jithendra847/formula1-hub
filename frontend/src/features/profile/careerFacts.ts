import type { Fact } from '../../components/FactList'
import type { Career } from '../../types/f1'

// The source has no fastest laps of older races.
const FIRST_FASTEST_LAPS = 2004

function partOfRaces(count: number, career: Career) {
  if (career.races === 0) return undefined
  return `${Math.round((100 * count) / career.races)}% of all races`
}

// The totals of a driver or team, for the profiles and the comparison.
export function careerFacts(career: Career): Fact[] {
  const lastYear = career.seasons[0]?.year ?? 0

  return [
    {
      label: 'Championships',
      value: String(career.championship_years.length),
      detail: career.championship_years.join(', '),
    },
    { label: 'Races', value: String(career.races) },
    {
      label: 'Wins',
      value: String(career.wins),
      detail: partOfRaces(career.wins, career),
    },
    { label: 'Podiums', value: String(career.podiums) },
    {
      label: 'Pole positions',
      value: String(career.poles),
      detail: partOfRaces(career.poles, career),
    },
    {
      label: 'Fastest laps',
      value: lastYear >= FIRST_FASTEST_LAPS ? String(career.fastest_laps) : 'Unknown',
      detail: `Counted since ${FIRST_FASTEST_LAPS}`,
    },
    { label: 'Championship points', value: String(career.points) },
  ]
}
