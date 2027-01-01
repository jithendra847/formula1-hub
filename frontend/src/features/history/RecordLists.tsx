import { Loading } from '../../components/Loading'
import { LoadError } from '../../components/Message'
import type { Championship } from '../../types/f1'
import RecordList from './RecordList'
import './RecordLists.css'
import { useRecords } from './historyQueries'

type RecordListsProps = {
  championship: Championship
}

function RecordLists({ championship }: RecordListsProps) {
  const records = useRecords(championship)

  if (records.isPending) return <Loading text="Loading the records…" />
  if (records.isError) return <LoadError />

  return (
    <>
      <p className="records-note">
        World championship races only, without sprints.
        {championship === 'constructors' &&
          ' For some older cars the source lists each engine as its own team, such as Lotus-Climax and Lotus-Ford. Their numbers are not added together.'}
      </p>

      <div className="records">
        <RecordList title="Titles" records={records.data.titles} />
        <RecordList title="Wins" records={records.data.wins} />
        <RecordList title="Podiums" records={records.data.podiums} />
        <RecordList title="Races" records={records.data.races} />
      </div>
    </>
  )
}

export default RecordLists
