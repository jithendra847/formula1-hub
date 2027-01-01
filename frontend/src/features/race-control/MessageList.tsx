import '../../components/DataTable.css'
import { Loading } from '../../components/Loading'
import { Message } from '../../components/Message'
import { formatClock } from '../../utils/format'
import OpenF1Error from '../sessions/OpenF1Error'
import './MessageList.css'
import { useRaceControlMessages } from '../sessions/sessionQueries'

// The messages from race control in the order they were sent.
function MessageList({ sessionKey }: { sessionKey: string }) {
  const messages = useRaceControlMessages(sessionKey)

  if (messages.isPending) return <Loading text="Loading the messages…" />
  if (messages.isError) return <OpenF1Error />
  if (messages.data.length === 0) {
    return <Message title="OpenF1 has no messages for this session." />
  }

  // A race can have dozens of blue flags, which hide the important messages.
  const shown = messages.data.filter((message) => message.flag !== 'BLUE')
  const blueFlags = messages.data.length - shown.length
  // Only races and sprints have lap numbers.
  const hasLaps = shown.some((message) => message.lap_number !== null)

  return (
    <>
      <p className="messages-note">
        Times are in your time zone. Safety cars and red flags stand out.
        {blueFlags > 0 &&
          ` Blue flags, which tell a slower car to let others past, are left out (${blueFlags}).`}
      </p>

      <table className="data-table">
        <thead>
          <tr>
            <th>Time</th>
            {hasLaps && <th>Lap</th>}
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((message, index) => (
            <tr key={index}>
              <td className="data-table__position">{formatClock(message.date)}</td>
              {hasLaps && (
                <td className="data-table__position">{message.lap_number}</td>
              )}
              <td
                className={
                  message.category === 'SafetyCar' || message.flag === 'RED'
                    ? 'messages__important'
                    : ''
                }
              >
                {message.message}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default MessageList
