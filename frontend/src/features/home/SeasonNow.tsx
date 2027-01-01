import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Loading } from '../../components/Loading'
import { LoadError, Message } from '../../components/Message'
import { formatDate } from '../../utils/format'
import RaceResultsTable from '../races/RaceResultsTable'
import { useLatestPodium } from '../races/raceQueries'
import StandingsTable from '../seasons/StandingsTable'
import './SeasonNow.css'

// The podium of the latest race, and the top of the championship.
function SeasonNow() {
  const podium = useLatestPodium()

  if (podium.isPending) {
    return (
      <section className="season-now">
        <Loading text="Loading the latest race…" />
        <Loading text="Loading the standings…" />
      </section>
    )
  }
  if (podium.isError) return <LoadError />
  if (podium.data.length === 0) return <Message title="There are no races yet." />

  const race = podium.data[0].race

  return (
    <section className="season-now">
      <div>
        <p className="season-now__label">
          Latest race, {formatDate(race.race_date)}
        </p>
        <h2>{race.name}</h2>
        <RaceResultsTable results={podium.data} />
        <Link to={`/races/${race.id}`} className="season-now__link">
          Full race results
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div>
        <p className="season-now__label">Drivers’ championship</p>
        <h2>{race.year} standings</h2>
        <StandingsTable year={race.year} championship="drivers" limit={3} />
        <Link
          to={`/seasons/${race.year}?view=drivers`}
          className="season-now__link"
        >
          Full standings
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

export default SeasonNow
