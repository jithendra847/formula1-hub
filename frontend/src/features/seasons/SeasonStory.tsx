import { useChampions } from '../history/historyQueries'
import { useSeasonRaces, useStandings } from './seasonQueries'
import { seasonText } from './seasonText'

// A short text about a season, made from our own data.
function SeasonStory({ year }: { year: number }) {
  const races = useSeasonRaces(year)
  const drivers = useStandings(year, 'drivers')
  const teams = useStandings(year, 'constructors')
  const champions = useChampions()

  if (!races.data || !drivers.data || !teams.data || !champions.data) return null

  return (
    <p className="page-header__story">
      {seasonText(year, drivers.data, teams.data, races.data.length, champions.data)}
    </p>
  )
}

export default SeasonStory
