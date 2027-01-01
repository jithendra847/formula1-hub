import { lazy, Suspense } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Loading } from '../../components/Loading'
import Page from '../../components/Page'
import PageIntro from '../../components/PageIntro'
import Tabs from '../../components/Tabs'
import { findView } from '../../utils/findView'
import ChampionsTable from './ChampionsTable'
import RecordLists from './RecordLists'
import Story from './Story'

// The chart library is large, so it is only loaded when this tab opens.
const Trends = lazy(() => import('./Trends'))

const tabs = [
  { view: 'story', label: 'The story' },
  { view: 'champions', label: 'Champions' },
  { view: 'drivers', label: 'Driver records' },
  { view: 'constructors', label: 'Team records' },
  { view: 'trends', label: 'Trends' },
]

function HistoryPage() {
  const [searchParams] = useSearchParams()
  const view = findView(tabs, searchParams.get('view'))

  return (
    <Page>
      <PageIntro title="History">
        The story of Formula 1 from 1950 until today, every world champion, and the
        drivers and teams with the most titles, wins, podiums and races.
      </PageIntro>

      <Tabs label="History" tabs={tabs} openView={view} />
      {view === 'story' && <Story />}
      {view === 'champions' && <ChampionsTable />}
      {view === 'drivers' && <RecordLists championship="drivers" />}
      {view === 'constructors' && <RecordLists championship="constructors" />}
      {view === 'trends' && (
        <Suspense fallback={<Loading text="Loading the charts…" />}>
          <Trends />
        </Suspense>
      )}
    </Page>
  )
}

export default HistoryPage
