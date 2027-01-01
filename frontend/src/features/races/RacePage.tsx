import { Link, useParams } from 'react-router-dom'
import About from '../../components/About'
import BackLink from '../../components/BackLink'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import Page from '../../components/Page'
import type { Fact } from '../../components/FactList'
import PageHeader from '../../components/PageHeader'
import RelatedLinks from '../../components/RelatedLinks'
import { formatDate, fullName } from '../../utils/format'
import CircuitMap from '../circuits/CircuitMap'
import { layoutOfRace } from '../circuits/findLayout'
import { FIRST_SESSION_YEAR } from '../sessions/sessionQueries'
import RaceDetails from './RaceDetails'
import RaceSessionLinks from './RaceSessionLinks'
import { useRace, useRaceResults } from './raceQueries'

function RacePage() {
  const { raceId = '' } = useParams()
  const race = useRace(raceId)
  const results = useRaceResults(raceId)

  if (race.isPending || results.isPending) return <LoadingPage text="Loading the race…" />
  if (race.isError || results.isError) {
    return <LoadErrorPage error={race.error ?? results.error} />
  }

  const { name, year, round, race_date, race_url, circuit } = race.data
  // In the 1950s two drivers could share the winning car.
  const winners = results.data.filter((result) => result.finishing_position === 1)
  const fastestLap = results.data.find((result) => result.fastest_lap_rank === 1)

  const hasSessions = year >= FIRST_SESSION_YEAR && results.data.length > 0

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
      <BackLink to={`/seasons/${year}`}>{year} season</BackLink>

      <PageHeader
        label={`Round ${round}, ${year}`}
        title={name}
        facts={facts}
        picture={
          <CircuitMap
            layoutId={layoutOfRace(circuit.circuit_ref, year, name)}
            name={circuit.name}
            year={year}
          />
        }
      >
        <p className="page-header__text">
          {formatDate(race_date)}
          <br />
          <Link to={`/circuits/${circuit.circuit_ref}`}>{circuit.name}</Link>,{' '}
          {circuit.location}, {circuit.country}
        </p>
        <RelatedLinks>
          <Link to={`/analytics/${year}`}>Season charts</Link>
          {hasSessions && <RaceSessionLinks race={race.data} />}
        </RelatedLinks>
        {race_url && <About address={race_url} />}
      </PageHeader>

      <RaceDetails raceId={raceId} results={results.data} />
    </Page>
  )
}

export default RacePage
