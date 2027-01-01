import { Link, useParams } from 'react-router-dom'
import About from '../../components/About'
import BackLink from '../../components/BackLink'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import { Message } from '../../components/Message'
import Page from '../../components/Page'
import PageHeader from '../../components/PageHeader'
import RelatedLinks from '../../components/RelatedLinks'
import { formatDate, fullName } from '../../utils/format'
import SeasonHistory from '../profile/SeasonHistory'
import { careerFacts } from '../profile/careerFacts'
import { careerStory } from '../profile/careerStory'
import DriverPhoto from './DriverPhoto'
import { useDriver, useDriverCareer } from './driverQueries'

function DriverProfilePage() {
  const { driverRef = '' } = useParams()
  const driver = useDriver(driverRef)
  const career = useDriverCareer(driverRef)

  if (driver.isPending || career.isPending) return <LoadingPage text="Loading the driver…" />
  if (driver.isError || career.isError) {
    return <LoadErrorPage error={driver.error ?? career.error} />
  }

  const name = fullName(driver.data)
  const { nationality, date_of_birth, permanent_number, profile_url } = driver.data

  return (
    <Page>
      <BackLink to="/drivers">All drivers</BackLink>

      <PageHeader
        label={nationality ?? 'Formula 1 driver'}
        title={name}
        facts={careerFacts(career.data)}
        photo={profile_url && <DriverPhoto name={name} address={profile_url} />}
      >
        {date_of_birth && (
          <p className="page-header__text">Born {formatDate(date_of_birth)}</p>
        )}
        {permanent_number && (
          <p className="page-header__text">Car number {permanent_number}</p>
        )}
        <RelatedLinks>
          <Link to={`/compare?first=${driverRef}`}>Compare with another driver</Link>
        </RelatedLinks>
        <p className="page-header__story">{careerStory(name, career.data)}</p>
        {profile_url && <About address={profile_url} />}
      </PageHeader>

      {career.data.seasons.length > 0 ? (
        <SeasonHistory career={career.data} championship="drivers" />
      ) : (
        <Message title="There are no race results for this driver." />
      )}
    </Page>
  )
}

export default DriverProfilePage
