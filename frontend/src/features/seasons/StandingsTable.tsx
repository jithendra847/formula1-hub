import '../../components/DataTable.css'
import { LoadError, Message } from '../../components/Message'
import { formatPosition, fullName } from '../../utils/format'
import { useStandings } from './seasonQueries'

type StandingsTableProps = {
  year: number
  championship: 'drivers' | 'constructors'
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
          const team = standing.constructor

          return (
            <tr
              key={standing.driver?.driver_ref ?? team.constructor_ref}
              className={standing.position === 1 ? 'data-table__row--first' : ''}
            >
              <td className="data-table__position">
                {formatPosition(standing.position_text)}
              </td>
              <td>
                <span className="data-table__name">
                  {standing.driver ? fullName(standing.driver) : team.name}
                </span>
                {standing.driver && (
                  <span className="data-table__team">{team.name}</span>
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
