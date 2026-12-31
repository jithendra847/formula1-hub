import type { Fact } from '../../components/FactList'
import type { Career } from '../../types/f1'

// The totals at the top of a driver or team profile.
export function careerFacts(career: Career): Fact[] {
  return [
    {
      label: 'Championships',
      value: String(career.championship_years.length),
      detail: career.championship_years.join(', '),
    },
    { label: 'Wins', value: String(career.wins) },
    { label: 'Podiums', value: String(career.podiums) },
    { label: 'Races', value: String(career.races) },
  ]
}
