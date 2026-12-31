import '../../components/DataTable.css'
import type { Lap, SessionDriver } from '../../types/openf1'
import { formatTime } from '../../utils/format'
import SessionDriverName from '../sessions/SessionDriverName'
import { fastestLaps } from './laps'

type FastestLapTableProps = {
  laps: Lap[]
  drivers: SessionDriver[]
}

function FastestLapTable({ laps, drivers }: FastestLapTableProps) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Pos.</th>
          <th>Driver</th>
          <th className="data-table__number data-table__optional">Lap</th>
          <th className="data-table__number data-table__optional">Sector 1</th>
          <th className="data-table__number data-table__optional">Sector 2</th>
          <th className="data-table__number data-table__optional">Sector 3</th>
          <th className="data-table__number">Time</th>
        </tr>
      </thead>
      <tbody>
        {fastestLaps(laps).map((lap, index) => (
          <tr
            key={lap.driver_number}
            className={index === 0 ? 'data-table__row--first' : ''}
          >
            <td className="data-table__position">{index + 1}</td>
            <td>
              <SessionDriverName drivers={drivers} carNumber={lap.driver_number} />
            </td>
            <td className="data-table__number data-table__optional">
              {lap.lap_number}
            </td>
            <td className="data-table__number data-table__optional">
              {lap.duration_sector_1?.toFixed(3) ?? '–'}
            </td>
            <td className="data-table__number data-table__optional">
              {lap.duration_sector_2?.toFixed(3) ?? '–'}
            </td>
            <td className="data-table__number data-table__optional">
              {lap.duration_sector_3?.toFixed(3) ?? '–'}
            </td>
            <td className="data-table__number">{formatTime(lap.lap_duration!)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default FastestLapTable
