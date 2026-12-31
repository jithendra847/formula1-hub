import { useParams, useSearchParams, Link } from 'react-router-dom'
import { LoadError, Message } from '../../components/Message'
import Page from '../../components/Page'
import SeasonCalendar from './SeasonCalendar'
import SeasonHeader from './SeasonHeader'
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

  if (seasons.isPending) return <Message title="Loading seasons…" />
  if (seasons.isError) return <LoadError />

  // The API lists the newest season first. /seasons shows that one.
  const years = seasons.data.map((season) => season.year)
  const year = params.year ? Number(params.year) : years[0]

  if (!years.includes(year)) {
    return (
      <Message title="This season does not exist.">
        <Link to="/seasons">Go to the newest season</Link>
      </Message>
    )
  }

  // The open tab is part of the address, so the back button returns to it.
  const view = searchParams.get('view') ?? 'calendar'

  return (
    <Page>
      <SeasonHeader year={year} years={years} view={view} />

      <nav className="season-tabs" aria-label="Season details">
        {tabs.map((tab) => (
          <Link
            key={tab.view}
            to={`/seasons/${year}?view=${tab.view}`}
            className="season-tabs__link"
            aria-current={tab.view === view ? 'page' : undefined}
            preventScrollReset
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {view === 'drivers' && <StandingsTable year={year} championship="drivers" />}
      {view === 'constructors' && (
        <StandingsTable year={year} championship="constructors" />
      )}
      {view === 'calendar' && <SeasonCalendar year={year} />}
    </Page>
  )
}

export default SeasonPage
