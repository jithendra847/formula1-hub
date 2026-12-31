import Chart from '../../components/Chart'
import { LoadError, Message } from '../../components/Message'
import '../../components/Section.css'
import type { Championship } from '../../types/f1'
import SeasonNumbers from './SeasonNumbers'
import { useSeasonAnalytics } from './analyticsQueries'
import {
  placesChart,
  placesGained,
  podiumEntries,
  podiumsChart,
  pointsChart,
} from './charts'

type SeasonChartsProps = {
  year: number
  championship: Championship
}

// The height of a bar chart depends on the number of bars.
const BAR_HEIGHT = 32

function SeasonCharts({ year, championship }: SeasonChartsProps) {
  const analytics = useSeasonAnalytics(year, championship)

  if (analytics.isPending) return <Message title="Loading the charts…" />
  if (analytics.isError) return <LoadError />

  const { races, entries } = analytics.data
  if (entries.length === 0) {
    return (
      <Message title={`There is no constructors’ championship for ${year}.`}>
        It was first held in 1958.
      </Message>
    )
  }

  const who = championship === 'drivers' ? 'drivers' : 'teams'
  const hasSprints = year >= 2021
  const someoneLostPoints = entries.some(
    (entry) => entry.points_by_round[races.length - 1] !== entry.official_points,
  )

  return (
    <>
      <section className="section">
        <h2 className="section__title">Points after each race</h2>
        <p className="section__text">
          The best five {who} of the championship, round by round.
          {hasSprints && ' Sprint points are included.'}
          {someoneLostPoints &&
            ' The lines show all points scored. Some official totals are lower, because only the best results counted or points were taken away.'}
        </p>
        <Chart option={pointsChart(analytics.data)} height={420} />
      </section>

      <section className="section">
        <h2 className="section__title">Podiums</h2>
        <p className="section__text">
          Races finished in the first three places.
          {hasSprints && ' Sprints do not count.'}
        </p>
        <Chart
          option={podiumsChart(entries)}
          height={80 + podiumEntries(entries).length * BAR_HEIGHT}
        />
      </section>

      <section className="section">
        <h2 className="section__title">Places gained in a race</h2>
        <p className="section__text">
          Average start minus average finish, for the best ten {who}, in races they
          finished. Most values are positive, because a car that retires ahead of you is
          also a place gained. Starts from the pit lane are left out.
        </p>
        <Chart
          option={placesChart(entries)}
          height={40 + placesGained(entries).length * BAR_HEIGHT}
        />
      </section>

      <section className="section">
        <h2 className="section__title">All numbers</h2>
        <SeasonNumbers entries={entries} />
      </section>
    </>
  )
}

export default SeasonCharts
