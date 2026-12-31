import { Link } from 'react-router-dom'
import BackLink from '../../components/BackLink'
import PageHeader from '../../components/PageHeader'
import RelatedLinks from '../../components/RelatedLinks'
import type { Meeting, Session } from '../../types/openf1'
import { formatDate } from '../../utils/format'
import { isSameWeekend } from '../../utils/isSameWeekend'
import { useSeasonRaces } from '../seasons/seasonQueries'

type SessionHeaderProps = {
  // The section of the website, for example "/telemetry".
  path: string
  year: string
  session: Session
  meeting: Meeting
}

function SessionHeader({ path, year, session, meeting }: SessionHeaderProps) {
  const races = useSeasonRaces(Number(year))
  // Testing before the season has no race.
  const race = races.data?.find((x) => isSameWeekend(x.race_date, session.date_start))
  const address = `${year}/${session.session_key}`

  return (
    <>
      <BackLink to={`${path}?view=${year}`}>{year} sessions</BackLink>

      <PageHeader label={meeting.meeting_name} title={session.session_name} facts={[]}>
        <p className="page-header__text">
          {formatDate(session.date_start)}
          <br />
          {meeting.circuit_short_name}, {meeting.country_name}
        </p>
        <RelatedLinks>
          {path === '/telemetry' ? (
            <Link to={`/race-control/${address}`}>Result and race control</Link>
          ) : (
            <Link to={`/telemetry/${address}`}>Lap times and tyres</Link>
          )}
          {race && <Link to={`/races/${race.id}`}>All results of this weekend</Link>}
        </RelatedLinks>
      </PageHeader>
    </>
  )
}

export default SessionHeader
