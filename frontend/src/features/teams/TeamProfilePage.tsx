import { Link, useParams } from 'react-router-dom'
import About from '../../components/About'
import BackLink from '../../components/BackLink'
import LoadErrorPage from '../../components/LoadErrorPage'
import { LoadingPage } from '../../components/Loading'
import { Message } from '../../components/Message'
import Page from '../../components/Page'
import PageHeader from '../../components/PageHeader'
import RelatedLinks from '../../components/RelatedLinks'
import '../../components/Section.css'
import SeasonHistory from '../profile/SeasonHistory'
import { careerFacts } from '../profile/careerFacts'
import { careerStory } from '../profile/careerStory'
import TeamDrivers from './TeamDrivers'
import { useTeam, useTeamCareer } from './teamQueries'

function TeamProfilePage() {
  const { teamRef = '' } = useParams()
  const team = useTeam(teamRef)
  const career = useTeamCareer(teamRef)

  if (team.isPending || career.isPending) return <LoadingPage text="Loading the team…" />
  if (team.isError || career.isError) {
    return <LoadErrorPage error={team.error ?? career.error} />
  }

  const { seasons } = career.data // newest first

  return (
    <Page>
      <BackLink to="/teams">All teams</BackLink>

      <PageHeader
        label={team.data.nationality ?? 'Formula 1 team'}
        title={team.data.name}
        facts={careerFacts(career.data)}
      >
        <RelatedLinks>
          <Link to={`/compare?view=constructors&first=${teamRef}`}>
            Compare with another team
          </Link>
        </RelatedLinks>
        <p className="page-header__story">{careerStory(team.data.name, career.data)}</p>
        {team.data.profile_url && <About address={team.data.profile_url} />}
      </PageHeader>

      {seasons.length > 0 ? (
        <>
          <TeamDrivers teamRef={teamRef} year={seasons[0].year} />
          <section className="section">
            <h2>Every season</h2>
            <SeasonHistory career={career.data} championship="constructors" />
          </section>
        </>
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
