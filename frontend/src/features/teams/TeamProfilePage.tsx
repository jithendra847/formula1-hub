import { useParams } from 'react-router-dom'
import BackLink from '../../components/BackLink'
import { Message } from '../../components/Message'
import Page from '../../components/Page'
import PageHeader from '../../components/PageHeader'
import ProblemPage from '../../components/ProblemPage'
import SeasonHistory from '../profile/SeasonHistory'
import { careerFacts } from '../profile/careerFacts'
import { useTeam, useTeamCareer } from './teamQueries'

function TeamProfilePage() {
  const { teamRef = '' } = useParams()
  const team = useTeam(teamRef)
  const career = useTeamCareer(teamRef)

  if (team.isPending || career.isPending) return <Message title="Loading the team…" />
  if (team.isError || career.isError) return <ProblemPage />

  return (
    <Page>
      <BackLink to="/teams">All teams</BackLink>

      <PageHeader
        label={team.data.nationality ?? 'Formula 1 team'}
        title={team.data.name}
        facts={careerFacts(career.data)}
      />

      {career.data.seasons.length > 0 ? (
        <SeasonHistory career={career.data} championship="constructors" />
      ) : (
        <Message title="This team is not in any constructors’ standings.">
          The championship was first held in 1958, and the Indianapolis 500 never
          counted towards it.
        </Message>
      )}
    </Page>
  )
}

export default TeamProfilePage
