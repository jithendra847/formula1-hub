import '../../components/DataTable.css'
import type { RaceResult } from '../../types/f1'
import { formatPosition, fullName } from '../../utils/format'

function RaceResultsTable({ results }: { results: RaceResult[] }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Pos.</th>
          <th>Driver</th>
          <th className="data-table__number data-table__optional">Grid</th>
          <th className="data-table__number data-table__optional">Laps</th>
          <th className="data-table__number">Time or status</th>
          <th className="data-table__number">Points</th>
        </tr>
      </thead>
      <tbody>
        {results.map((result) => (
          <tr
            key={result.id}
            className={result.position_text === '1' ? 'data-table__row--first' : ''}
          >
            <td className="data-table__position">
              {formatPosition(result.position_text)}
            </td>
            <td>
              <span className="data-table__name">{fullName(result.driver)}</span>
              <span className="data-table__team">{result.constructor.name}</span>
            </td>
            <td className="data-table__number data-table__optional">
              {/* 0 means the driver had no normal place on the grid. */}
              {result.grid_position || '–'}
            </td>
            <td className="data-table__number data-table__optional">
              {result.laps_completed}
            </td>
            <td className="data-table__number">{result.race_time ?? result.status}</td>
            <td className="data-table__number">{result.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default RaceResultsTable
