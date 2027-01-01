import { ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loading } from '../../components/Loading'
import { formatDate, formatSessionTime } from '../../utils/format'
import CircuitShape from '../circuits/CircuitShape'
import { newestLayout } from '../circuits/findLayout'
import { openf1Circuits } from '../circuits/openf1Circuits'
import { useNextRace } from '../races/raceQueries'
import Countdown from './Countdown'
import './NextRace.css'

// The current time in milliseconds, updated every second.
function useNow() {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  return now
}

// The next race weekend: a countdown and the start of every session.
function NextRace() {
  const { data: sessions = [], isPending } = useNextRace()
  const now = useNow()

  if (isPending) {
    return (
      <section className="season-now">
        <Loading text="Loading the next race…" />
        <Loading text="Loading its sessions…" />
      </section>
    )
  }

  // Without a schedule the homepage leaves this part out.
  const race = sessions.find((session) => session.name === 'Race')
  if (!race) return null

  const nextSession = sessions.find((session) => Date.parse(session.starts_at) > now)
  const circuitRef = openf1Circuits[race.circuit]
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

  return (
    <section className="season-now">
      <div>
        <p className="season-now__label">
          Next race, {race.circuit}, {race.country}
        </p>
        <h2>{race.event_name}</h2>
        <Countdown milliseconds={Date.parse(race.starts_at) - now} />
        {circuitRef && (
          <Link to={`/circuits/${circuitRef}`} className="next-circuit">
            <CircuitShape layoutId={newestLayout(circuitRef)?.id} />
            <span className="season-now__link">
              Circuit and past winners
              <ArrowUpRight size={16} aria-hidden="true" />
            </span>
          </Link>
        )}
      </div>

      <div>
        <ul className="session-list">
          {sessions.map((session) => (
            <li key={session.id} className="session-list__item">
              <span className="session-list__name">
                {session.name}
                {session === nextSession && (
                  <span className="session-list__next">Next</span>
                )}
              </span>
              <time dateTime={session.starts_at}>
                {formatSessionTime(session.starts_at)}
              </time>
            </li>
          ))}
        </ul>
        <p className="session-list__note">
          Times are in your time zone, {timeZone}. Schedule from{' '}
          <a href="https://openf1.org">OpenF1</a>, updated{' '}
          {formatDate(race.imported_at)}.
        </p>
      </div>
    </section>
  )
}

export default NextRace
