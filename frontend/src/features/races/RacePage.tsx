import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { LoadError, Message } from '../../components/Message'
import Page from '../../components/Page'
import type { Fact } from '../../components/FactList'
import PageHeader from '../../components/PageHeader'
import { formatDate, fullName } from '../../utils/format'
import RaceResultsTable from './RaceResultsTable'
import { useRace, useRaceResults } from './raceQueries'
import './RacePage.css'

function RacePage() {
  const { raceId = '' } = useParams()
  const race = useRace(raceId)
  const results = useRaceResults(raceId)

  if (race.isPending || results.isPending) return <Message title="Loading the race…" />
  if (race.isError || results.isError) return <LoadError />

  const { name, year, round, race_date, circuit } = race.data
  // In the 1950s two drivers could share the winning car.
  const winners = results.data.filter((result) => result.finishing_position === 1)
  const fastestLap = results.data.find((result) => result.fastest_lap_rank === 1)

  const facts: Fact[] = []
  if (winners.length > 0) {
    facts.push({
      label: 'Winner',
      value: winners.map((winner) => fullName(winner.driver)).join(' and '),
      detail: winners[0].constructor.name,
    })
  }
  if (fastestLap?.fastest_lap_time) {
    facts.push({
      label: 'Fastest lap',
      value: fastestLap.fastest_lap_time,
      detail: fullName(fastestLap.driver),
    })
  }

  return (
    <Page>
      <Link to={`/seasons/${year}`} className="race-page__back">
        <ArrowLeft size={16} aria-hidden="true" />
        {year} season
      </Link>

      <PageHeader label={`Round ${round}, ${year}`} title={name} facts={facts}>
        <p className="race-page__details">
          {formatDate(race_date)}
          <br />
          {circuit.name}, {circuit.location}, {circuit.country}
        </p>
      </PageHeader>

      {results.data.length > 0 ? (
        <RaceResultsTable results={results.data} />
      ) : (
        <Message title="There are no results for this race yet." />
      )}
    </Page>
  )
}

export default RacePage
