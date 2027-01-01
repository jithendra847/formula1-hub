import { useParams, useSearchParams, Link } from 'react-router-dom'
import About from '../../components/About'
import Explained from '../../components/Explained'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import Page from '../../components/Page'
import ProblemPage from '../../components/ProblemPage'
import Tabs from '../../components/Tabs'
import { findView } from '../../utils/findView'
import SeasonCalendar from './SeasonCalendar'
import SeasonHeader from './SeasonHeader'
import SeasonStory from './SeasonStory'
import StandingsTable from './StandingsTable'
import { useSeasons } from './seasonQueries'
import './SeasonPage.css'

const tabs = [
  { view: 'calendar', label: 'Calendar' },
  { view: 'drivers', label: 'Drivers' },
  { view: 'constructors', label: 'Constructors' },
]

function SeasonPage() {
  const params = useParams()
  const [searchParams] = useSearchParams()
  const seasons = useSeasons()

  if (seasons.isPending) return <LoadingPage text="Loading seasons…" />
  if (seasons.isError) return <LoadErrorPage error={seasons.error} />

  // The API lists the newest season first. /seasons shows that one.
  const years = seasons.data.map((season) => season.year)
  const year = params.year ? Number(params.year) : years[0]

  if (!years.includes(year)) {
    return (
      <ProblemPage title="This season does not exist">
        <Link to="/seasons">Go to the newest season</Link>
      </ProblemPage>
    )
  }

  const view = findView(tabs, searchParams.get('view'))
  const article = seasons.data.find((season) => season.year === year)?.season_url

  return (
    <Page>
      <SeasonHeader
        label="Formula 1 World Championship"
        path="/seasons"
        year={year}
        years={years}
        view={view}
        story={<SeasonStory year={year} />}
        about={article && <About address={article} />}
      >
        <Link to={`/analytics/${year}?view=${view}`}>Season charts</Link>
      </SeasonHeader>

      <Tabs label="Season details" tabs={tabs} openView={view} />

      {view !== 'calendar' && (
        <Explained title="How points work">
          Since 2010 the first ten of a race score 25, 18, 15, 12, 10, 8, 6, 4, 2 and 1
          points. Before that fewer drivers scored, and a win gave 8, 9 or 10 points. Until
          1990 only the best results of a driver counted, not all of them.
        </Explained>
      )}
      {view === 'drivers' && <StandingsTable year={year} championship="drivers" />}
      {view === 'constructors' && (
        <StandingsTable year={year} championship="constructors" />
      )}
      {view === 'calendar' && <SeasonCalendar year={year} />}
    </Page>
  )
}

export default SeasonPage
