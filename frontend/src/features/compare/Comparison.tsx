import { Link } from 'react-router-dom'
import BackLink from '../../components/BackLink'
import Chart from '../../components/Chart'
import { Message } from '../../components/Message'
import PageIntro from '../../components/PageIntro'
import ProblemPage from '../../components/ProblemPage'
import RelatedLinks from '../../components/RelatedLinks'
import '../../components/Section.css'
import type { Championship } from '../../types/f1'
import CareerTable from './CareerTable'
import { nameOf, useCareer, useDetails } from './compareQueries'
import { placesChart, winsChart } from './compareCharts'

type ComparisonProps = {
  championship: Championship
  first: string
  second: string
}

function Comparison({ championship, first, second }: ComparisonProps) {
  const details = [useDetails(championship, first), useDetails(championship, second)]
  const careers = [useCareer(championship, first), useCareer(championship, second)]

  if ([...details, ...careers].some((answer) => answer.isError)) return <ProblemPage />

  const [firstDetails, secondDetails] = details.map((answer) => answer.data)
  const [firstCareer, secondCareer] = careers.map((answer) => answer.data)
  if (!firstDetails || !secondDetails || !firstCareer || !secondCareer) {
    return <Message title="Loading the comparison…" />
  }

  const one = { name: nameOf(firstDetails), career: firstCareer }
  const two = { name: nameOf(secondDetails), career: secondCareer }
  const start = `/compare?view=${championship}`

  return (
    <>
      <BackLink to={start}>New comparison</BackLink>
      <PageIntro title={`${one.name} and ${two.name}`}>
        World championship races only, without sprints. The points system changed several
        times, so points of different years do not have the same value.
      </PageIntro>
      <RelatedLinks>
        <Link to={`${start}&first=${second}`}>Replace {one.name}</Link>
        <Link to={`${start}&first=${first}`}>Replace {two.name}</Link>
      </RelatedLinks>

      <section className="section">
        <h2>Career</h2>
        <CareerTable one={one} two={two} />
      </section>

      <section className="section">
        <h2>Place in the championship</h2>
        <p className="section__text">
          The highest line is best. A gap means that there was no place in that year.
        </p>
        <Chart option={placesChart(one, two)} height={360} />
      </section>

      <section className="section">
        <h2>Wins in each season</h2>
        <Chart option={winsChart(one, two)} height={320} />
      </section>
    </>
  )
}

export default Comparison
