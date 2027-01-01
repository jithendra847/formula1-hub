import { Link, useParams, useSearchParams } from 'react-router-dom'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import Page from '../../components/Page'
import ProblemPage from '../../components/ProblemPage'
import Tabs from '../../components/Tabs'
import SeasonHeader from '../seasons/SeasonHeader'
import { useSeasons } from '../seasons/seasonQueries'
import SeasonCharts from './SeasonCharts'

const tabs = [
  { view: 'drivers', label: 'Drivers' },
  { view: 'constructors', label: 'Teams' },
]

function AnalyticsPage() {
  const params = useParams()
  const [searchParams] = useSearchParams()
  const seasons = useSeasons()

  if (seasons.isPending) return <LoadingPage text="Loading seasons…" />
  if (seasons.isError) return <LoadErrorPage error={seasons.error} />

  // The API lists the newest season first. /analytics shows that one.
  const years = seasons.data.map((season) => season.year)
  const year = params.year ? Number(params.year) : years[0]

  if (!years.includes(year)) {
    return (
      <ProblemPage title="This season does not exist">
        <Link to="/analytics">Go to the newest season</Link>
      </ProblemPage>
    )
  }

  const view = searchParams.get('view') === 'constructors' ? 'constructors' : 'drivers'

  return (
    <Page>
      <SeasonHeader
        label="Season analytics"
        path="/analytics"
        year={year}
        years={years}
        view={view}
      >
        <Link to={`/seasons/${year}?view=${view}`}>Standings and calendar</Link>
        <Link to={`/compare?view=${view}`}>
          Compare two {view === 'drivers' ? 'drivers' : 'teams'}
        </Link>
      </SeasonHeader>
      <Tabs label="Championship" tabs={tabs} openView={view} />
      <SeasonCharts year={year} championship={view} />
    </Page>
  )
}

export default AnalyticsPage
