import { Link } from 'react-router-dom'
import type { Constructor, Driver } from '../../types/f1'
import { fullName } from '../../utils/format'

type DriverAndTeamProps = {
  driver: Driver
  team: Constructor | null
}

// A driver's name with the team below it. Both open their profile.
function DriverAndTeam({ driver, team }: DriverAndTeamProps) {
  return (
    <>
      <Link to={`/drivers/${driver.driver_ref}`} className="data-table__name">
        {fullName(driver)}
      </Link>
      {team && (
        <Link to={`/teams/${team.constructor_ref}`} className="data-table__team">
          {team.name}
        </Link>
      )}
    </>
  )
}

export default DriverAndTeam
