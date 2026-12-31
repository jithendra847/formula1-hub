import { Link } from 'react-router-dom'
import '../../components/DataTable.css'
import type { Career, Championship } from '../../types/f1'
import { formatPosition } from '../../utils/format'

type SeasonHistoryProps = {
  career: Career
  championship: Championship
}

// Every season of a driver or team. Championship years stand out.
function SeasonHistory({ career, championship }: SeasonHistoryProps) {
  const isDriver = championship === 'drivers'

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Season</th>
          {isDriver && <th>Team</th>}
          <th className="data-table__number">Pos.</th>
          <th className="data-table__number">Wins</th>
          <th className="data-table__number">Points</th>
        </tr>
      </thead>
      <tbody>
        {career.seasons.map((season) => (
          <tr
            key={season.year}
            className={
              career.championship_years.includes(season.year)
                ? 'data-table__row--first'
                : ''
            }
          >
            <td>
              <Link
                to={`/seasons/${season.year}?view=${championship}`}
                className="data-table__name"
              >
                {season.year}
              </Link>
            </td>
            {isDriver && (
              <td>
                {season.constructor && (
                  <Link
                    to={`/teams/${season.constructor.constructor_ref}`}
                  >
                    {season.constructor.name}
                  </Link>
                )}
              </td>
            )}
            <td className="data-table__number">
              {formatPosition(season.position_text)}
            </td>
            <td className="data-table__number">{season.wins}</td>
            <td className="data-table__number">{season.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default SeasonHistory
