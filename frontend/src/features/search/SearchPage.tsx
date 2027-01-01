import { useSearchParams } from 'react-router-dom'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import { Message } from '../../components/Message'
import NameList from '../../components/NameList'
import Page from '../../components/Page'
import PageIntro from '../../components/PageIntro'
import { fullName } from '../../utils/format'
import { useCircuits } from '../circuits/circuitQueries'
import { useDrivers } from '../drivers/driverQueries'
import { useSeasons } from '../seasons/seasonQueries'
import { useTeams } from '../teams/teamQueries'
import SearchSection from './SearchSection'

// Each list has its own search in the API, so this asks all of them.
function SearchResults({ text }: { text: string }) {
  const options = new URLSearchParams({ search: text }).toString()
  const drivers = useDrivers(options)
  const teams = useTeams(options)
  const circuits = useCircuits(options)
  const seasons = useSeasons()

  if (drivers.isPending || teams.isPending || circuits.isPending || seasons.isPending) {
    return <LoadingPage text="Searching…" />
  }
  if (drivers.isError || teams.isError || circuits.isError || seasons.isError) {
    const error = drivers.error ?? teams.error ?? circuits.error ?? seasons.error
    return <LoadErrorPage error={error} />
  }

  // Finds the season in "1976", but also in "1976 season".
  const foundSeasons = seasons.data.filter((season) => text.includes(String(season.year)))
  const driverCount = drivers.data.pagination.total_items
  const teamCount = teams.data.pagination.total_items
  const circuitCount = circuits.data.pagination.total_items
  const total = foundSeasons.length + driverCount + teamCount + circuitCount

  return (
    <Page>
      <PageIntro title="Search">
        {total} {total === 1 ? 'result' : 'results'} for “{text}”
      </PageIntro>

      {total === 0 && (
        <Message title="Nothing found.">
          Check the spelling, or try a last name, a country or a year such as 1976.
        </Message>
      )}

      {foundSeasons.length > 0 && (
        <NameList
          title="Seasons"
          count={foundSeasons.length}
          items={foundSeasons.map((season) => ({
            address: `/seasons/${season.year}`,
            name: `${season.year} season`,
            detail: 'Races and standings',
          }))}
        />
      )}
      <SearchSection
        title="Drivers"
        count={driverCount}
        listAddress="/drivers"
        search={text}
        items={drivers.data.data.map((driver) => ({
          address: `/drivers/${driver.driver_ref}`,
          name: fullName(driver),
          detail: driver.nationality,
        }))}
      />
      <SearchSection
        title="Teams"
        count={teamCount}
        listAddress="/teams"
        search={text}
        items={teams.data.data.map((team) => ({
          address: `/teams/${team.constructor_ref}`,
          name: team.name,
          detail: team.nationality,
        }))}
      />
      <SearchSection
        title="Circuits"
        count={circuitCount}
        listAddress="/circuits"
        search={text}
        items={circuits.data.data.map((circuit) => ({
          address: `/circuits/${circuit.circuit_ref}`,
          name: circuit.name,
          detail: `${circuit.location}, ${circuit.country}`,
        }))}
      />
    </Page>
  )
}

// Opened by the search box in the menu, for example /search?q=hamilton.
function SearchPage() {
  const [searchParams] = useSearchParams()
  const text = searchParams.get('q')

  if (!text) {
    return (
      <Page>
        <PageIntro title="Search">Type a name or a year in the search box.</PageIntro>
      </Page>
    )
  }
  return <SearchResults text={text} />
}

export default SearchPage
