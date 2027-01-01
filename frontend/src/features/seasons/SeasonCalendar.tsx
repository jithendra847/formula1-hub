import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Loading } from '../../components/Loading'
import { LoadError } from '../../components/Message'
import { formatShortDate, fullName } from '../../utils/format'
import CircuitShape from '../circuits/CircuitShape'
import { layoutOfRace } from '../circuits/findLayout'
import { useSeasonRaces, useSeasonWinners } from './seasonQueries'

function SeasonCalendar({ year }: { year: number }) {
  const races = useSeasonRaces(year)
  const winners = useSeasonWinners(year)

  if (races.isPending || winners.isPending) {
    return <Loading text="Loading the calendar…" />
  }
  if (races.isError || winners.isError) return <LoadError />

  return (
    <ol className="season-calendar">
      {races.data.map((race) => {
        // In the 1950s two drivers could share the winning car.
        const raceWinners = winners.data.filter(
          (result) => result.race_id === race.id,
        )
        const names = raceWinners.map((result) => fullName(result.driver))

        return (
          <li key={race.id}>
            <Link to={`/races/${race.id}`} className="season-race">
              <span className="season-race__round">{race.round}</span>
              <time className="season-race__date" dateTime={race.race_date}>
                {formatShortDate(race.race_date)}
              </time>
              <CircuitShape
                layoutId={layoutOfRace(race.circuit.circuit_ref, year, race.name)}
              />
              <span>
                <span className="season-race__name">{race.name}</span>
                <span className="season-race__detail">
                  {race.circuit.name}, {race.circuit.country}
                </span>
              </span>
              <span className="season-race__winner">
                {raceWinners.length > 0 ? (
                  <>
                    <span className="season-race__driver">
                      {names.join(' and ')}
                    </span>
                    <span className="season-race__detail">
                      {raceWinners[0].constructor.name}
                    </span>
                  </>
                ) : (
                  <span className="season-race__detail">No result yet</span>
                )}
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          </li>
        )
      })}
    </ol>
  )
}

export default SeasonCalendar
