import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import FactList from '../../components/FactList'
import { useLatestPodium } from '../races/raceQueries'
import { useSeasonFacts } from '../seasons/useSeasonFacts'

function SeasonFacts({ year }: { year: number }) {
  return <FactList facts={useSeasonFacts(year)} />
}

// Shows the season of the latest race. Without data, the general text stays.
function ChampionshipPanel() {
  const podium = useLatestPodium()
  const year = podium.data?.[0]?.race.year

  return (
    <aside className="championship-overview-panel">
      <div className="championship-overview-panel__header">
        <span>THE CHAMPIONSHIP</span>
        {year && (
          <span className="championship-overview-panel__season-tag">{year}</span>
        )}
      </div>

      <div className="championship-overview-panel__title">
        <p>SPEED. STRATEGY. PRECISION.</p>
        <h2>
          THE
          <br />
          <span>{year ?? 'F1'}</span>
          <br />
          SEASON
        </h2>
      </div>

      {year ? (
        <SeasonFacts year={year} />
      ) : (
        <p className="championship-overview-panel__text">
          From the opening lights to the final chequered flag, explore the
          drivers, teams, circuits and moments of the championship.
        </p>
      )}

      <Link to="/seasons" className="championship-overview-panel__link">
        <span>View season overview</span>
        <ArrowUpRight size={18} />
      </Link>

      <span className="championship-overview-panel__watermark" aria-hidden="true">
        F1
      </span>
    </aside>
  )
}

export default ChampionshipPanel
