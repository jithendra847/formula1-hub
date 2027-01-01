import { Link, useParams } from 'react-router-dom'
import About from '../../components/About'
import BackLink from '../../components/BackLink'
import '../../components/DataTable.css'
import type { Fact } from '../../components/FactList'
import { Message } from '../../components/Message'
import Page from '../../components/Page'
import PageHeader from '../../components/PageHeader'
import ProblemPage from '../../components/ProblemPage'
import { fullName } from '../../utils/format'
import DriverAndTeam from '../races/DriverAndTeam'
import CircuitMap from './CircuitMap'
import { useCircuit, useCircuitWinners } from './circuitQueries'
import { newestLayout } from './findLayout'
import { mostWins } from './mostWins'

function CircuitPage() {
  const { circuitRef = '' } = useParams()
  const circuit = useCircuit(circuitRef)
  const winners = useCircuitWinners(circuitRef)

  if (circuit.isPending || winners.isPending) {
    return <Message title="Loading the circuit…" />
  }
  if (circuit.isError || winners.isError) return <ProblemPage />

  const { name, location, country, circuit_url } = circuit.data
  // In the 1950s two drivers could share the winning car, which gives one race
  // two winners. This list has every race once.
  const races = winners.data.filter(
    (winner, index) => winner.race_id !== winners.data[index - 1]?.race_id,
  )

  const facts: Fact[] = [{ label: 'Races', value: String(races.length) }]
  if (races.length > 0) {
    facts.push({ label: 'First race', value: String(races[races.length - 1].race.year) })
  }
  facts.push(
    ...mostWins('Most wins, driver', winners.data.map((win) => fullName(win.driver))),
    ...mostWins('Most wins, team', races.map((race) => race.constructor.name)),
  )

  return (
    <Page>
      <BackLink to="/circuits">All circuits</BackLink>

      <PageHeader label={country ?? 'Formula 1 circuit'} title={name} facts={facts}>
        <p className="page-header__text">{location}</p>
        {circuit_url && <About address={circuit_url} />}
      </PageHeader>

      <CircuitMap layoutId={newestLayout(circuitRef)?.id} name={name} />

      {races.length === 0 ? (
        <Message title="No race has been held at this circuit yet." />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Year</th>
              <th>Race</th>
              <th>Winner</th>
            </tr>
          </thead>
          <tbody>
            {races.map(({ race }) => (
              <tr key={race.id}>
                <td className="data-table__position">{race.year}</td>
                <td>
                  <Link to={`/races/${race.id}`} className="data-table__name">
                    {race.name}
                  </Link>
                </td>
                <td>
                  {winners.data
                    .filter((winner) => winner.race_id === race.id)
                    .map((winner) => (
                      <DriverAndTeam
                        key={winner.id}
                        driver={winner.driver}
                        team={winner.constructor}
                      />
                    ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Page>
  )
}

export default CircuitPage
