import '../../components/DataTable.css'
import type { QualifyingResult } from '../../types/f1'
import DriverAndTeam from './DriverAndTeam'

function QualifyingTable({ results }: { results: QualifyingResult[] }) {
  // Most races before 2006 have one time for each driver, not Q1, Q2 and Q3.
  const hasParts = results.some((result) => result.q2_time)

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Pos.</th>
          <th>Driver</th>
          {hasParts && (
            <>
              <th className="data-table__number data-table__optional">Q1</th>
              <th className="data-table__number data-table__optional">Q2</th>
              <th className="data-table__number data-table__optional">Q3</th>
            </>
          )}
          <th className={`data-table__number ${hasParts ? 'data-table__phone' : ''}`}>
            Time
          </th>
        </tr>
      </thead>
      <tbody>
        {results.map((result) => (
          <tr
            key={result.id}
            className={result.position === 1 ? 'data-table__row--first' : ''}
          >
            <td className="data-table__position">{result.position ?? '–'}</td>
            <td>
              <DriverAndTeam driver={result.driver} team={result.constructor} />
            </td>
            {hasParts && (
              <>
                <td className="data-table__number data-table__optional">
                  {result.q1_time ?? '–'}
                </td>
                <td className="data-table__number data-table__optional">
                  {result.q2_time ?? '–'}
                </td>
                <td className="data-table__number data-table__optional">
                  {result.q3_time ?? '–'}
                </td>
              </>
            )}
            {/* Phones have room for one time: the last one the driver set. */}
            <td className={`data-table__number ${hasParts ? 'data-table__phone' : ''}`}>
              {result.q3_time ?? result.q2_time ?? result.q1_time ?? '–'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default QualifyingTable
