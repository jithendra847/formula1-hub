import NameList from '../../components/NameList'
import { useLatestYear } from '../races/raceQueries'
import { useSeasonRaces } from '../seasons/seasonQueries'

function SeasonCircuits({ year }: { year: number }) {
  const races = useSeasonRaces(year)
  if (!races.data) return null

  return (
    <NameList
      title={`${year} season`}
      count={races.data.length}
      items={races.data.map((race) => ({
        address: `/circuits/${race.circuit.circuit_ref}`,
        name: race.circuit.name,
        detail: race.name,
      }))}
    />
  )
}

// The circuits of the season that the latest race belongs to, in race order.
function LatestSeasonCircuits() {
  const year = useLatestYear()

  return year ? <SeasonCircuits year={year} /> : null
}

export default LatestSeasonCircuits
