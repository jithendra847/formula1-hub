import { Loading } from '../../components/Loading'
import NameList from '../../components/NameList'
import { useLatestPodium } from '../races/raceQueries'
import { useSeasonRaces } from '../seasons/seasonQueries'
import CircuitShape from './CircuitShape'
import { layoutOfRace } from './findLayout'

function SeasonCircuits({ year }: { year: number }) {
  const races = useSeasonRaces(year)
  if (races.isPending) return <Loading text="Loading the season…" />
  if (!races.data) return null

  return (
    <NameList
      title={`${year} season`}
      count={races.data.length}
      items={races.data.map((race) => ({
        address: `/circuits/${race.circuit.circuit_ref}`,
        name: race.circuit.name,
        detail: race.name,
        picture: (
          <CircuitShape
            layoutId={layoutOfRace(race.circuit.circuit_ref, year, race.name)}
          />
        ),
      }))}
    />
  )
}

// The circuits of the season that the latest race belongs to, in race order.
function LatestSeasonCircuits() {
  const podium = useLatestPodium()
  if (podium.isPending) return <Loading text="Loading the season…" />

  const year = podium.data?.[0]?.race.year
  return year ? <SeasonCircuits year={year} /> : null
}

export default LatestSeasonCircuits
