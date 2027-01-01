import { Link, useParams, useSearchParams } from 'react-router-dom'
import Explained from '../../components/Explained'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import Page from '../../components/Page'
import ProblemPage from '../../components/ProblemPage'
import Tabs from '../../components/Tabs'
import SessionHeader from '../sessions/SessionHeader'
import {
  useSession,
  useSessionDrivers,
  useSessionResults,
} from '../sessions/sessionQueries'
import LapTimes from './LapTimes'
import TyreStints from './TyreStints'

const tabs = [
  { view: 'laps', label: 'Lap times' },
  { view: 'tyres', label: 'Tyres' },
]

function TelemetryPage() {
  const { year = '', sessionKey = '' } = useParams()
  const [searchParams] = useSearchParams()
  const { isPending, error, session, meeting } = useSession(year, sessionKey)
  const drivers = useSessionDrivers(sessionKey)
  const results = useSessionResults(sessionKey)

  if (isPending || drivers.isPending || results.isPending) {
    return <LoadingPage text="Loading the session…" />
  }
  if (error || drivers.isError || results.isError) {
    return <LoadErrorPage error={error ?? drivers.error ?? results.error} />
  }
  if (!session || !meeting) {
    return (
      <ProblemPage title="This session does not exist">
        <Link to="/telemetry">Choose another session</Link>
      </ProblemPage>
    )
  }

  // Show the drivers in the order in which they finished.
  const order = results.data.map((result) => result.driver_number)
  const sortedDrivers = drivers.data.toSorted(
    (a, b) => order.indexOf(a.driver_number) - order.indexOf(b.driver_number),
  )
  const view = searchParams.get('view') === 'tyres' ? 'tyres' : 'laps'

  return (
    <Page>
      <SessionHeader path="/telemetry" year={year} session={session} meeting={meeting} />
      <Tabs label="Session details" tabs={tabs} openView={view} />
      {view === 'laps' && <LapTimes sessionKey={sessionKey} drivers={sortedDrivers} />}
      {view === 'tyres' && (
        <>
          <Explained title="Which tyres are there?">
            Soft tyres are the fastest but wear out first, hard tyres last the longest, and
            medium is in between. Intermediate is for a damp track and wet for heavy rain.
          </Explained>
          <TyreStints sessionKey={sessionKey} drivers={sortedDrivers} />
        </>
      )}
    </Page>
  )
}

export default TelemetryPage
