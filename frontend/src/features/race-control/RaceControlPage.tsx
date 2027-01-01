import { Link, useParams, useSearchParams } from 'react-router-dom'
import Explained from '../../components/Explained'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import Page from '../../components/Page'
import ProblemPage from '../../components/ProblemPage'
import Tabs from '../../components/Tabs'
import SessionHeader from '../sessions/SessionHeader'
import { useSession } from '../sessions/sessionQueries'
import MessageList from './MessageList'
import SessionResultTable from './SessionResultTable'

const tabs = [
  { view: 'result', label: 'Result' },
  { view: 'messages', label: 'Race control messages' },
]

function RaceControlPage() {
  const { year = '', sessionKey = '' } = useParams()
  const [searchParams] = useSearchParams()
  const { isPending, error, session, meeting } = useSession(year, sessionKey)

  if (isPending) return <LoadingPage text="Loading the session…" />
  if (error) return <LoadErrorPage error={error} />
  if (!session || !meeting) {
    return (
      <ProblemPage title="This session does not exist">
        <Link to="/race-control">Choose another session</Link>
      </ProblemPage>
    )
  }

  const view = searchParams.get('view') === 'messages' ? 'messages' : 'result'

  return (
    <Page>
      <SessionHeader path="/race-control" year={year} session={session} meeting={meeting} />
      <Tabs label="Session details" tabs={tabs} openView={view} />
      {view === 'result' && <SessionResultTable sessionKey={sessionKey} />}
      {view === 'messages' && (
        <>
          <Explained title="What do the flags mean?">
            Yellow means danger ahead: slow down and do not overtake. Green means the track
            is clear again, and red stops the session. After an accident a safety car can
            lead the field slowly until the track is clear.
          </Explained>
          <MessageList sessionKey={sessionKey} />
        </>
      )}
    </Page>
  )
}

export default RaceControlPage
