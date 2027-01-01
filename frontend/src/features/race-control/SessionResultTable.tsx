import '../../components/DataTable.css'
import { Loading } from '../../components/Loading'
import { Message } from '../../components/Message'
import type { SessionResult } from '../../types/openf1'
import { formatTime } from '../../utils/format'
import OpenF1Error from '../sessions/OpenF1Error'
import SessionDriverName from '../sessions/SessionDriverName'
import { useSessionDrivers, useSessionResults } from '../sessions/sessionQueries'

function positionLabel(result: SessionResult) {
  if (result.dsq) return 'DSQ'
  if (result.dns) return 'DNS'
  if (result.dnf) return 'RET'
  return result.position ?? '–'
}

// Qualifying has a time for Q1, Q2 and Q3. The last one decides the position.
function finalTime({ duration }: SessionResult) {
  const seconds = Array.isArray(duration)
    ? duration.findLast((time) => time !== null)
    : duration
  return seconds ? formatTime(seconds) : '–'
}

// A gap is a number of seconds, or a text such as "+1 LAP".
function gap({ gap_to_leader }: SessionResult) {
  if (typeof gap_to_leader === 'string') return gap_to_leader
  if (typeof gap_to_leader === 'number' && gap_to_leader > 0) {
    return `+${gap_to_leader.toFixed(3)}`
  }
  return '–'
}

function SessionResultTable({ sessionKey }: { sessionKey: string }) {
  const results = useSessionResults(sessionKey)
  const drivers = useSessionDrivers(sessionKey)

  if (results.isPending || drivers.isPending) {
    return <Loading text="Loading the result…" />
  }
  if (results.isError || drivers.isError) return <OpenF1Error />
  if (results.data.length === 0) {
    return <Message title="OpenF1 has no result for this session." />
  }

  // In qualifying the gaps of Q1, Q2 and Q3 cannot be compared.
  const isQualifying = results.data.some((result) => Array.isArray(result.duration))

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Pos.</th>
          <th>Driver</th>
          <th className="data-table__number data-table__optional">Laps</th>
          <th className="data-table__number">Time</th>
          {!isQualifying && (
            <th className="data-table__number data-table__optional">Gap</th>
          )}
        </tr>
      </thead>
      <tbody>
        {results.data.map((result) => (
          <tr
            key={result.driver_number}
            className={result.position === 1 ? 'data-table__row--first' : ''}
          >
            <td className="data-table__position">{positionLabel(result)}</td>
            <td>
              <SessionDriverName
                drivers={drivers.data}
                carNumber={result.driver_number}
              />
            </td>
            <td className="data-table__number data-table__optional">
              {result.number_of_laps}
            </td>
            <td className="data-table__number">{finalTime(result)}</td>
            {!isQualifying && (
              <td className="data-table__number data-table__optional">{gap(result)}</td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default SessionResultTable
