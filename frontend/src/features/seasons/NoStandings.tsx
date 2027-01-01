import { Message } from '../../components/Message'

// In place of the standings or charts of a season that has none.
function NoStandings({ year }: { year: number }) {
  if (year < 1958) {
    return (
      <Message title={`There was no constructors’ championship in ${year}.`}>
        It was first held in 1958.
      </Message>
    )
  }
  return (
    <Message title={`There are no results of ${year} yet.`}>
      New results are added every Monday after a race.
    </Message>
  )
}

export default NoStandings
