import type { SessionDriver } from '../../types/openf1'
import { driverName } from '../../utils/format'

type SessionDriverNameProps = {
  drivers: SessionDriver[]
  carNumber: number
}

// A driver's name with the team below it, in a table with OpenF1 data.
function SessionDriverName({ drivers, carNumber }: SessionDriverNameProps) {
  const driver = drivers.find((x) => x.driver_number === carNumber)

  return (
    <>
      <span className="data-table__name">
        {driver ? driverName(driver) : `Car ${carNumber}`}
      </span>
      <span className="data-table__team">{driver?.team_name}</span>
    </>
  )
}

export default SessionDriverName
