import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import { useSeasonFacts } from './useSeasonFacts'

type SeasonHeaderProps = {
  year: number
  years: number[]
  view: string
}

function SeasonHeader({ year, years, view }: SeasonHeaderProps) {
  const navigate = useNavigate()
  const facts = useSeasonFacts(year)

  // The years run from newest to oldest.
  const index = years.indexOf(year)
  const nextYear = years[index - 1]
  const previousYear = years[index + 1]

  return (
    <PageHeader
      label="Formula 1 World Championship"
      title={String(year)}
      facts={facts}
    >
      <div className="year-picker">
        {previousYear && (
          <Link
            to={`/seasons/${previousYear}?view=${view}`}
            className="year-picker__arrow"
            aria-label={`Go to ${previousYear}`}
          >
            <ChevronLeft size={18} />
          </Link>
        )}

        <select
          className="year-picker__select"
          aria-label="Choose a season"
          value={year}
          onChange={(event) =>
            navigate(`/seasons/${event.target.value}?view=${view}`)
          }
        >
          {years.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        {nextYear && (
          <Link
            to={`/seasons/${nextYear}?view=${view}`}
            className="year-picker__arrow"
            aria-label={`Go to ${nextYear}`}
          >
            <ChevronRight size={18} />
          </Link>
        )}
      </div>
    </PageHeader>
  )
}

export default SeasonHeader
