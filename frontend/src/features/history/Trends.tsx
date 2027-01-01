import Chart from '../../components/Chart'
import { LoadError, Message } from '../../components/Message'
import '../../components/Section.css'
import { useTrends } from './historyQueries'
import { finishersChart, winnersChart } from './trendCharts'

// How racing changed since 1950.
function Trends() {
  const trends = useTrends()

  if (trends.isPending) return <Message title="Loading the trends…" />
  if (trends.isError) return <LoadError />

  return (
    <>
      <section className="section">
        <h2>Cars that finished</h2>
        <p className="section__text">
          Cars with a place in the result, out of 100 that started. The others retired or
          were disqualified.
        </p>
        <Chart option={finishersChart(trends.data)} height={360} />
      </section>

      <section className="section">
        <h2>Races and winners</h2>
        <p className="section__text">
          The number of races in each season, and how many different drivers won them.
        </p>
        <Chart option={winnersChart(trends.data)} height={360} />
      </section>
    </>
  )
}

export default Trends
