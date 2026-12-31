import { useSearchParams } from 'react-router-dom'
import Page from '../../components/Page'
import PageIntro from '../../components/PageIntro'
import Tabs from '../../components/Tabs'
import ChampionsTable from './ChampionsTable'
import RecordLists from './RecordLists'

const tabs = [
  { view: 'champions', label: 'Champions' },
  { view: 'drivers', label: 'Driver records' },
  { view: 'constructors', label: 'Team records' },
]

function HistoryPage() {
  const [searchParams] = useSearchParams()
  const view = searchParams.get('view') ?? 'champions'

  return (
    <Page>
      <PageIntro title="History">
        Every world champion since 1950, and the drivers and teams with the most
        titles, wins, podiums and races.
      </PageIntro>

      <Tabs label="History" tabs={tabs} openView={view} />
      {view === 'champions' && <ChampionsTable />}
      {view === 'drivers' && <RecordLists championship="drivers" />}
      {view === 'constructors' && <RecordLists championship="constructors" />}
    </Page>
  )
}

export default HistoryPage
