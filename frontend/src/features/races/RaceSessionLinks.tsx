import { Link } from 'react-router-dom'
import type { Race } from '../../types/f1'
import { isSameWeekend } from '../../utils/isSameWeekend'
import { useSessions } from '../sessions/sessionQueries'

// Links to the OpenF1 pages of a race. They appear when OpenF1 has answered.
function RaceSessionLinks({ race }: { race: Race }) {
  const sessions = useSessions(race.year)
  const session = sessions.data?.find(
    (x) =>
      x.session_name === 'Race' &&
      !x.is_cancelled &&
      isSameWeekend(race.race_date, x.date_start),
  )
  if (!session) return null

  return (
    <>
      <Link to={`/telemetry/${race.year}/${session.session_key}`}>Lap times and tyres</Link>
      <Link to={`/race-control/${race.year}/${session.session_key}?view=messages`}>
        Race control messages
      </Link>
    </>
  )
}

export default RaceSessionLinks
