import { useSearchParams } from 'react-router-dom'
import Explained from '../../components/Explained'
import { Loading } from '../../components/Loading'
import { LoadError, Message } from '../../components/Message'
import Tabs, { type Tab } from '../../components/Tabs'
import type { RaceResult } from '../../types/f1'
import { findView } from '../../utils/findView'
import PitStopTable from './PitStopTable'
import QualifyingTable from './QualifyingTable'
import RaceResultsTable from './RaceResultsTable'
import { usePitStops, useQualifying, useSprintResults } from './raceQueries'

type RaceDetailsProps = {
  raceId: string
  results: RaceResult[]
}

// The race result, and a tab for each other part that this race has.
function RaceDetails({ raceId, results }: RaceDetailsProps) {
  const [searchParams] = useSearchParams()
  const qualifying = useQualifying(raceId)
  const sprint = useSprintResults(raceId)
  const pitStops = usePitStops(raceId)

  if (qualifying.isPending || sprint.isPending || pitStops.isPending) {
    return <Loading text="Loading the results…" />
  }
  if (qualifying.isError || sprint.isError || pitStops.isError) return <LoadError />

  const tabs: Tab[] = [{ view: 'race', label: 'Race' }]
  if (qualifying.data.length > 0) tabs.push({ view: 'qualifying', label: 'Qualifying' })
  if (sprint.data.length > 0) tabs.push({ view: 'sprint', label: 'Sprint' })
  if (pitStops.data.length > 0) tabs.push({ view: 'pit-stops', label: 'Pit stops' })

  const view = findView(tabs, searchParams.get('view'))

  return (
    <>
      {tabs.length > 1 && <Tabs label="Race details" tabs={tabs} openView={view} />}

      {view === 'race' && results.length > 0 && <RaceResultsTable results={results} />}
      {view === 'race' && results.length === 0 && (
        <Message title="There are no results for this race yet.">
          New results are added every Monday after a race.
        </Message>
      )}
      {view === 'qualifying' && (
        <>
          <Explained title="How qualifying works">
            The fastest lap decides who starts in front. Since 2006 there are three parts:
            the slowest drivers are out after Q1 and after Q2, and the last ten fight for
            first place in Q3. That place is called pole position.
          </Explained>
          <QualifyingTable results={qualifying.data} />
        </>
      )}
      {view === 'sprint' && (
        <>
          <Explained title="What is a sprint?">
            A short race of about 100 kilometres on the day before the Grand Prix, without
            a pit stop that the rules ask for. Since 2022 the first eight score points,
            from 8 for the winner down to 1.
          </Explained>
          <RaceResultsTable results={sprint.data} />
        </>
      )}
      {view === 'pit-stops' && (
        <>
          <Explained title="Why do drivers stop?">
            To change tyres, which get slower with every lap. In a dry race a driver must
            use at least two kinds of tyres, so at least one stop is needed. Adding fuel
            has not been allowed since 2010.
          </Explained>
          <PitStopTable results={results} pitStops={pitStops.data} />
        </>
      )}
    </>
  )
}

export default RaceDetails
