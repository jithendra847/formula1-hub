import { useSearchParams } from 'react-router-dom'
import ListFilters from '../../components/ListFilters'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import NameList from '../../components/NameList'
import Page from '../../components/Page'
import PageLinks from '../../components/PageLinks'
import SearchHeader from '../../components/SearchHeader'
import { useFilters } from '../../services/filterQueries'
import CircuitShape from './CircuitShape'
import LatestSeasonCircuits from './LatestSeasonCircuits'
import { useCircuits } from './circuitQueries'
import { newestLayout } from './findLayout'

const sortOptions = [
  { value: '', label: 'Sorted by name' },
  { value: 'country', label: 'Sorted by country' },
]

function CircuitListPage() {
  const [searchParams] = useSearchParams()
  const search = searchParams.get('search')
  const country = searchParams.get('country')
  // The address of this page has the same options as the API.
  const options = searchParams.toString()
  const circuits = useCircuits(options)
  const filters = useFilters()

  if (circuits.isPending) return <LoadingPage text="Loading circuits…" />
  if (circuits.isError) return <LoadErrorPage error={circuits.error} />

  const { total_items, total_pages } = circuits.data.pagination

  let title = 'All circuits since 1950'
  if (country) title = `Circuits in ${country}`
  if (search) title = `Results for “${search}”`

  return (
    <Page>
      <SearchHeader title="Circuits" hint="Name or place" />
      <ListFilters
        filterBy="country"
        allLabel="All countries"
        values={filters.data?.circuit_countries ?? []}
        sortOptions={sortOptions}
      />

      {options === '' && <LatestSeasonCircuits />}

      <NameList
        title={title}
        count={total_items}
        items={circuits.data.data.map((circuit) => ({
          address: `/circuits/${circuit.circuit_ref}`,
          name: circuit.name,
          detail: `${circuit.location}, ${circuit.country}`,
          picture: <CircuitShape layoutId={newestLayout(circuit.circuit_ref)?.id} />,
        }))}
      />
      <PageLinks totalPages={total_pages} />
    </Page>
  )
}

export default CircuitListPage
