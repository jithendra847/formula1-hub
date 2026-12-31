import '../../components/DataTable.css'
import type { PitStop, RaceResult } from '../../types/f1'
import { formatDuration, formatPosition } from '../../utils/format'
import DriverAndTeam from './DriverAndTeam'
import './PitStopTable.css'

type PitStopTableProps = {
  results: RaceResult[]
  pitStops: PitStop[]
}

// Every driver in finishing order, with the laps on which they stopped.
function PitStopTable({ results, pitStops }: PitStopTableProps) {
  function stopsOf(result: RaceResult) {
    return pitStops.filter(
      (stop) => stop.driver.driver_ref === result.driver.driver_ref,
    )
  }

  return (
    <>
      <table className="data-table">
        <thead>
          <tr>
            <th>Pos.</th>
            <th>Driver</th>
            <th>Stops</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <tr key={result.id}>
              <td className="data-table__position">
                {formatPosition(result.position_text)}
              </td>
              <td>
                <DriverAndTeam driver={result.driver} team={result.constructor} />
              </td>
              <td>
                <ul className="pit-stops">
                  {stopsOf(result).map((stop) => (
                    <li key={stop.id}>
                      Lap {stop.lap}{' '}
                      <span className="pit-stops__time">
                        {formatDuration(stop.duration_seconds)}
                      </span>
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="pit-stops-note">
        Times are for the whole pit lane, not only the stop itself. Stops of many
        minutes are races that were stopped with a red flag.
      </p>
    </>
  )
}

export default PitStopTable
