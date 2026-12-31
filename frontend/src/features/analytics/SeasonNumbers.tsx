import { Link } from 'react-router-dom'
import '../../components/DataTable.css'
import type { SeasonEntry } from '../../types/f1'
import { fullName } from '../../utils/format'

// The same numbers as in the charts, for every driver or team of the season.
function SeasonNumbers({ entries }: { entries: SeasonEntry[] }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Pos.</th>
          <th>Name</th>
          <th className="data-table__number">Points</th>
          <th className="data-table__number">Wins</th>
          <th className="data-table__number">Podiums</th>
          <th className="data-table__number data-table__optional">Start</th>
          <th className="data-table__number data-table__optional">Finish</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr
            key={entry.driver?.driver_ref ?? entry.constructor.constructor_ref}
            className={entry.position === 1 ? 'data-table__row--first' : ''}
          >
            <td className="data-table__position">{entry.position ?? '–'}</td>
            <td>
              <Link
                className="data-table__name"
                to={
                  entry.driver
                    ? `/drivers/${entry.driver.driver_ref}`
                    : `/teams/${entry.constructor.constructor_ref}`
                }
              >
                {entry.driver ? fullName(entry.driver) : entry.constructor.name}
              </Link>
            </td>
            <td className="data-table__number">{entry.official_points}</td>
            <td className="data-table__number">{entry.wins}</td>
            <td className="data-table__number">{entry.podiums}</td>
            <td className="data-table__number data-table__optional">
              {entry.average_start?.toFixed(1) ?? '–'}
            </td>
            <td className="data-table__number data-table__optional">
              {entry.average_finish?.toFixed(1) ?? '–'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default SeasonNumbers
