import { useParams } from 'react-router-dom'
import BackLink from '../../components/BackLink'
import { Message } from '../../components/Message'
import Page from '../../components/Page'
import PageHeader from '../../components/PageHeader'
import ProblemPage from '../../components/ProblemPage'
import { formatDate, fullName } from '../../utils/format'
import SeasonHistory from '../profile/SeasonHistory'
import { careerFacts } from '../profile/careerFacts'
import { useDriver, useDriverCareer } from './driverQueries'

function DriverProfilePage() {
  const { driverRef = '' } = useParams()
  const driver = useDriver(driverRef)
  const career = useDriverCareer(driverRef)

  if (driver.isPending || career.isPending) return <Message title="Loading the driver…" />
  if (driver.isError || career.isError) return <ProblemPage />

  const { nationality, date_of_birth } = driver.data

  return (
    <Page>
      <BackLink to="/drivers">All drivers</BackLink>

      <PageHeader
        label={nationality ?? 'Formula 1 driver'}
        title={fullName(driver.data)}
        facts={careerFacts(career.data)}
      >
        {date_of_birth && (
          <p className="page-header__text">Born {formatDate(date_of_birth)}</p>
        )}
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
