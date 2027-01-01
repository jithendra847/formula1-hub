import { Loading } from '../../components/Loading'
import NameList, { type NameListItem } from '../../components/NameList'
import { fullName } from '../../utils/format'
import { useTeamResults } from './teamQueries'

// Everyone who raced for the team in one season.
function TeamDrivers({ teamRef, year }: { teamRef: string; year: number }) {
  const results = useTeamResults(teamRef, year)
  if (results.isPending) return <Loading text="Loading the drivers…" />
  if (!results.data) return null

  // A driver has one result for each race, but belongs in the list once.
  const items: NameListItem[] = []
  for (const { driver } of results.data) {
    const address = `/drivers/${driver.driver_ref}`
    if (!items.some((item) => item.address === address)) {
      items.push({ address, name: fullName(driver), detail: null })
    }
  }

  return <NameList title={`Drivers in ${year}`} count={items.length} items={items} />
}

export default TeamDrivers
