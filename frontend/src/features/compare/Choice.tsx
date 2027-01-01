import { useSearchParams } from 'react-router-dom'
import { Loading } from '../../components/Loading'
import { LoadError } from '../../components/Message'
import NameList from '../../components/NameList'
import PageLinks from '../../components/PageLinks'
import SearchHeader from '../../components/SearchHeader'
import Tabs from '../../components/Tabs'
import type { Championship } from '../../types/f1'
import LatestSeasonNames from '../seasons/LatestSeasonNames'
import ChosenName from './ChosenName'
import { nameOf, refOf, useNames } from './compareQueries'

const tabs = [
  { view: 'drivers', label: 'Drivers' },
  { view: 'constructors', label: 'Teams' },
]

type ChoiceProps = {
  championship: Championship
  // Null until the first driver or team is chosen.
  first: string | null
}

// The names to choose from. Each link adds one name to the address.
function Choice({ championship, first }: ChoiceProps) {
  const [searchParams] = useSearchParams()
  const options = new URLSearchParams(searchParams)
  options.delete('view')
  options.delete('first')
  const names = useNames(championship, options.toString())

  if (names.isPending) return <Loading text="Loading the names…" />
  if (names.isError) return <LoadError />

  const { total_items, total_pages } = names.data.pagination
  const search = searchParams.get('search')
  const who = championship === 'drivers' ? 'drivers' : 'teams'
  const path = first
    ? `/compare?view=${championship}&first=${first}&second=`
    : `/compare?view=${championship}&first=`

  return (
    <>
      <SearchHeader title="Compare" />
      {first ? (
        <ChosenName championship={championship} chosen={first} />
      ) : (
        <Tabs label="Compare" tabs={tabs} openView={championship} />
      )}

      {options.size === 0 && (
        <LatestSeasonNames championship={championship} path={path} />
      )}
      <NameList
        title={search ? `Results for “${search}”` : `All ${who} since 1950`}
        count={total_items}
        items={names.data.data.map((details) => ({
          address: path + refOf(details),
          name: nameOf(details),
          detail: details.nationality,
        }))}
      />
      <PageLinks totalPages={total_pages} />
    </>
  )
}

export default Choice
