import { useSearchParams } from 'react-router-dom'
import ListFilters from '../../components/ListFilters'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import NameList from '../../components/NameList'
import Page from '../../components/Page'
import PageLinks from '../../components/PageLinks'
import SearchHeader from '../../components/SearchHeader'
import { useFilters } from '../../services/filterQueries'
import LatestSeasonNames from '../seasons/LatestSeasonNames'
import { useTeams } from './teamQueries'

const sortOptions = [
  { value: '', label: 'Sorted by name' },
  { value: 'nationality', label: 'Sorted by nationality' },
]

function TeamListPage() {
  const [searchParams] = useSearchParams()
  const search = searchParams.get('search')
  const nationality = searchParams.get('nationality')
  // The address of this page has the same options as the API.
  const options = searchParams.toString()
  const teams = useTeams(options)
  const filters = useFilters()

  if (teams.isPending) return <LoadingPage text="Loading teams…" />
  if (teams.isError) return <LoadErrorPage error={teams.error} />

  const { total_items, total_pages } = teams.data.pagination

  let title = 'All teams since 1950'
  if (nationality) title = `${nationality} teams`
  if (search) title = `Results for “${search}”`

  return (
    <Page>
      <SearchHeader title="Teams" />
      <ListFilters
        filterBy="nationality"
        allLabel="All nationalities"
        values={filters.data?.constructor_nationalities ?? []}
        sortOptions={sortOptions}
      />

      {options === '' && (
        <LatestSeasonNames championship="constructors" path="/teams/" />
      )}

      <NameList
        title={title}
        count={total_items}
        items={teams.data.data.map((team) => ({
          address: `/teams/${team.constructor_ref}`,
          name: team.name,
          detail: team.nationality,
        }))}
      />
      <PageLinks totalPages={total_pages} />
    </Page>
  )
}

export default TeamListPage
