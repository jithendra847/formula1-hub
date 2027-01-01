import NameList, { type NameListItem } from '../../components/NameList'
import type { Championship } from '../../types/f1'
import { fullName } from '../../utils/format'
import { useLatestYear } from '../races/raceQueries'
import { useStandings } from './seasonQueries'

type LatestSeasonNamesProps = {
  championship: Championship
  // The start of each link, such as "/drivers/". The driver or team follows.
  path: string
}

function SeasonNames({
  year,
  championship,
  path,
}: LatestSeasonNamesProps & { year: number }) {
  const standings = useStandings(year, championship)
  if (!standings.data) return null

  const items: NameListItem[] = standings.data.map(
    ({ driver, constructor, points }) =>
      driver
        ? {
            address: path + driver.driver_ref,
            name: fullName(driver),
            detail: constructor.name,
          }
        : {
            address: path + constructor.constructor_ref,
            name: constructor.name,
            detail: `${points} points`,
          },
  )

  return <NameList title={`${year} season`} count={items.length} items={items} />
}

// Everyone in the season that the latest race belongs to, best first.
function LatestSeasonNames({ championship, path }: LatestSeasonNamesProps) {
  const year = useLatestYear()

  return year ? (
    <SeasonNames year={year} championship={championship} path={path} />
  ) : null
}

export default LatestSeasonNames
