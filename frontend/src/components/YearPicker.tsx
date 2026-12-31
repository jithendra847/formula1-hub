import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Select from './Select'
import './YearPicker.css'

type YearPickerProps = {
  // The address of the page without the year, for example "/seasons".
  path: string
  year: number
  // From newest to oldest.
  years: number[]
  view: string
}

// A list of all years, with arrows to the year before and after.
function YearPicker({ path, year, years, view }: YearPickerProps) {
  const navigate = useNavigate()

  const index = years.indexOf(year)
  const nextYear = years[index - 1]
  const previousYear = years[index + 1]

  return (
    <div className="year-picker">
      {previousYear && (
        <Link
          to={`${path}/${previousYear}?view=${view}`}
          className="year-picker__arrow"
          aria-label={`Go to ${previousYear}`}
        >
          <ChevronLeft size={18} />
        </Link>
      )}

      <Select
        label="Choose a season"
        value={String(year)}
        options={years.map((x) => ({ value: String(x), label: String(x) }))}
        onChange={(newYear) => navigate(`${path}/${newYear}?view=${view}`)}
      />

      {nextYear && (
        <Link
          to={`${path}/${nextYear}?view=${view}`}
          className="year-picker__arrow"
          aria-label={`Go to ${nextYear}`}
        >
          <ChevronRight size={18} />
        </Link>
      )}
    </div>
  )
}

export default YearPicker
