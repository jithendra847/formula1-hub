import { Link } from 'react-router-dom'
import '../../components/DataTable.css'
import { LoadError, Message } from '../../components/Message'
import type { Championship } from '../../types/f1'
import { formatPosition } from '../../utils/format'
import DriverAndTeam from '../races/DriverAndTeam'
import { useStandings } from './seasonQueries'

type StandingsTableProps = {
  year: number
  championship: Championship
  // Show only the first rows. Without it, all of them.
  limit?: number
}

function StandingsTable({ year, championship, limit }: StandingsTableProps) {
  const standings = useStandings(year, championship)

  if (standings.isPending) return <Message title="Loading the standings…" />
  if (standings.isError) return <LoadError />

  if (standings.data.length === 0) {
    return (
      <Message title={`There are no ${championship}’ standings for ${year}.`}>
        {championship === 'constructors' &&
          'The constructors’ championship was first held in 1958.'}
      </Message>
    )
  }

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Pos.</th>
          <th>{championship === 'drivers' ? 'Driver' : 'Constructor'}</th>
          <th className="data-table__number">Wins</th>
          <th className="data-table__number">Points</th>
        </tr>
      </thead>
      <tbody>
        {standings.data.slice(0, limit).map((standing) => {
          const { driver, constructor: team } = standing

          return (
            <tr
              key={driver?.driver_ref ?? team.constructor_ref}
              className={standing.position === 1 ? 'data-table__row--first' : ''}
            >
              <td className="data-table__position">
                {formatPosition(standing.position_text)}
              </td>
              <td>
                {driver ? (
                  <DriverAndTeam driver={driver} team={team} />
                ) : (
                  <Link
                    to={`/teams/${team.constructor_ref}`}
                    className="data-table__name"
                  >
                    {team.name}
                  </Link>
                )}
              </td>
              <td className="data-table__number">{standing.wins}</td>
              <td className="data-table__number">{standing.points}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export default StandingsTable
