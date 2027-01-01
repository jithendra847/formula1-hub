import { yearChart } from '../../components/yearChart'
import type { SeasonTrend } from '../../types/f1'

// How many of 100 cars finished the race.
export function finishersChart(trends: SeasonTrend[]) {
  const years = trends.map((season) => season.year)
  const data = trends.map((season) =>
    season.starts ? Math.round((100 * season.finishes) / season.starts) : null,
  )
  return yearChart(years, [{ name: 'Cars that finished (%)', data }], { max: 100 })
}

export function winnersChart(trends: SeasonTrend[]) {
  const years = trends.map((season) => season.year)
  return yearChart(years, [
    { name: 'Different winners', data: trends.map((season) => season.winners) },
    { name: 'Races', data: trends.map((season) => season.races) },
  ])
}
