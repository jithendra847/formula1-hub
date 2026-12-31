import { useSearchParams } from 'react-router-dom'
import { LoadError, Message } from '../../components/Message'
import Tabs, { type Tab } from '../../components/Tabs'
import type { RaceResult } from '../../types/f1'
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
    return <Message title="Loading the results…" />
  }
  if (qualifying.isError || sprint.isError || pitStops.isError) return <LoadError />

  const tabs: Tab[] = [{ view: 'race', label: 'Race' }]
  if (qualifying.data.length > 0) tabs.push({ view: 'qualifying', label: 'Qualifying' })
  if (sprint.data.length > 0) tabs.push({ view: 'sprint', label: 'Sprint' })
  if (pitStops.data.length > 0) tabs.push({ view: 'pit-stops', label: 'Pit stops' })

  // An address can ask for a part that this race does not have.
  const openTab = tabs.find((tab) => tab.view === searchParams.get('view'))
  const view = openTab?.view ?? 'race'

  return (
    <>
      {tabs.length > 1 && <Tabs label="Race details" tabs={tabs} openView={view} />}

      {view === 'race' && results.length > 0 && <RaceResultsTable results={results} />}
      {view === 'race' && results.length === 0 && (
        <Message title="There are no results for this race yet." />
      )}
      {view === 'qualifying' && <QualifyingTable results={qualifying.data} />}
      {view === 'sprint' && <RaceResultsTable results={sprint.data} />}
      {view === 'pit-stops' && (
        <PitStopTable results={results} pitStops={pitStops.data} />
      )}
    </>
  )
}

export default RaceDetails
