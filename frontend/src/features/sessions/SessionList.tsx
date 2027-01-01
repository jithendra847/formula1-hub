import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../../components/Button.css'
import { Loading } from '../../components/Loading'
import { Message } from '../../components/Message'
import { formatShortDate } from '../../utils/format'
import OpenF1Error from './OpenF1Error'
import { useMeetings, useSessions } from './sessionQueries'

type SessionListProps = {
  // The section of the website, for example "/telemetry".
  path: string
  year: number
}

// Every race weekend of a year with its finished sessions, newest first.
function SessionList({ path, year }: SessionListProps) {
  const [now] = useState(() => Date.now())
  const meetings = useMeetings(year)
  const sessions = useSessions(year)

  if (meetings.isPending || sessions.isPending) {
    return <Loading text="Loading sessions…" />
  }
  if (meetings.isError || sessions.isError) return <OpenF1Error />

  const finished = sessions.data.filter(
    (session) => !session.is_cancelled && Date.parse(session.date_end) < now,
  )
  if (finished.length === 0) {
    return (
      <Message title={`No session of ${year} has finished yet.`}>
        Choose an earlier year to see its sessions.
      </Message>
    )
  }

  return (
    <ul className="weekend-list">
      {meetings.data.toReversed().map((meeting) => {
        const own = finished.filter(
          (session) => session.meeting_key === meeting.meeting_key,
        )
        if (own.length === 0) return null

        return (
          <li key={meeting.meeting_key} className="weekend">
            <span className="weekend__date">{formatShortDate(own[0].date_start)}</span>
            <span>
              <span className="weekend__name">{meeting.meeting_name}</span>
              <span className="weekend__place">
                {meeting.circuit_short_name}, {meeting.country_name}
              </span>
            </span>
            <span className="weekend__sessions">
              {own.map((session) => (
                <Link
                  key={session.session_key}
                  to={`${path}/${year}/${session.session_key}`}
                  className="button"
                >
                  {session.session_name}
                </Link>
              ))}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export default SessionList
