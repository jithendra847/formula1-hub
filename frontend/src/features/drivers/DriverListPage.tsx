import { useSearchParams } from 'react-router-dom'
import ListFilters from '../../components/ListFilters'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import NameList from '../../components/NameList'
import Page from '../../components/Page'
import PageLinks from '../../components/PageLinks'
import SearchHeader from '../../components/SearchHeader'
import { useFilters } from '../../services/filterQueries'
import { formatDate, fullName } from '../../utils/format'
import LatestSeasonNames from '../seasons/LatestSeasonNames'
import { useDrivers } from './driverQueries'

const sortOptions = [
  { value: '', label: 'Sorted by last name' },
  { value: 'nationality', label: 'Sorted by nationality' },
  { value: 'date_of_birth desc', label: 'Youngest first' },
  { value: 'date_of_birth', label: 'Oldest first' },
]

function DriverListPage() {
  const [searchParams] = useSearchParams()
  const search = searchParams.get('search')
  const nationality = searchParams.get('nationality')
  const showsBirthdays = searchParams.get('sort_by') === 'date_of_birth'
  // The address of this page has the same options as the API.
  const options = searchParams.toString()
  const drivers = useDrivers(options)
  const filters = useFilters()

  if (drivers.isPending) return <LoadingPage text="Loading drivers…" />
  if (drivers.isError) return <LoadErrorPage error={drivers.error} />

  const { total_items, total_pages } = drivers.data.pagination

  let title = 'All drivers since 1950'
  if (nationality) title = `${nationality} drivers`
  if (search) title = `Results for “${search}”`

  return (
    <Page>
      <SearchHeader title="Drivers" />
      <ListFilters
        filterBy="nationality"
        allLabel="All nationalities"
        values={filters.data?.driver_nationalities ?? []}
        sortOptions={sortOptions}
      />

      {options === '' && (
        <LatestSeasonNames championship="drivers" path="/drivers/" />
      )}

      <NameList
        title={title}
        count={total_items}
        items={drivers.data.data.map((driver) => ({
          address: `/drivers/${driver.driver_ref}`,
          name: fullName(driver),
          detail:
            showsBirthdays && driver.date_of_birth
              ? `Born ${formatDate(driver.date_of_birth)}`
              : driver.nationality,
        }))}
      />
      <PageLinks totalPages={total_pages} />
    </Page>
  )
}

export default DriverListPage
