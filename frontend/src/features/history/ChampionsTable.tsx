import { Link } from 'react-router-dom'
import '../../components/DataTable.css'
import { Loading } from '../../components/Loading'
import { LoadError, Message } from '../../components/Message'
import DriverAndTeam from '../races/DriverAndTeam'
import { useChampions } from './historyQueries'

// The champions of every finished season, newest first.
function ChampionsTable() {
  const champions = useChampions()

  if (champions.isPending) return <Loading text="Loading the champions…" />
  if (champions.isError) return <LoadError />
  if (champions.data.length === 0) return <Message title="There are no champions yet." />

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Year</th>
          <th>Drivers’ champion</th>
          <th>Constructors’ champion</th>
        </tr>
      </thead>
      <tbody>
        {champions.data.map(({ year, driver, driver_team, constructor: team }) => (
          <tr key={year}>
            <td className="data-table__position">
              <Link to={`/seasons/${year}`}>{year}</Link>
            </td>
            <td>
              <DriverAndTeam driver={driver} team={driver_team} />
            </td>
            <td>
              {team ? (
                <Link to={`/teams/${team.constructor_ref}`} className="data-table__name">
                  {team.name}
                </Link>
              ) : (
                'First held in 1958'
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default ChampionsTable
