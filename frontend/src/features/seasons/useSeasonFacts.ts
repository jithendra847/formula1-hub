import type { Fact } from '../../components/FactList'
import type { Standing } from '../../types/f1'
import { fullName } from '../../utils/format'
import { useSeasonRaces, useStandings } from './seasonQueries'

function pointsAndWins(standing: Standing) {
  const wins = standing.wins === 1 ? '1 win' : `${standing.wins} wins`
  return `${standing.points} points, ${wins}`
}

// The best driver and constructor of a season. Empty while the data loads.
export function useSeasonFacts(year: number) {
  const races = useSeasonRaces(year)
  const drivers = useStandings(year, 'drivers')
  const constructors = useStandings(year, 'constructors')

  const lastRound = races.data?.at(-1)?.round
  const bestDriver = drivers.data?.[0]
  const bestConstructor = constructors.data?.[0]

  // Until the last race is over there is a leader, but no champion.
  const isFinished = bestDriver?.round === lastRound
  const title = isFinished ? 'champion' : 'championship leader'

  const facts: Fact[] = []
  if (lastRound && bestDriver?.driver) {
    facts.push({
      label: `Drivers’ ${title}`,
      value: fullName(bestDriver.driver),
      detail: `${bestDriver.constructor.name}, ${pointsAndWins(bestDriver)}`,
    })
  }
  if (lastRound && bestConstructor) {
    facts.push({
      label: `Constructors’ ${title}`,
      value: bestConstructor.constructor.name,
      detail: pointsAndWins(bestConstructor),
    })
  }
  return facts
}
