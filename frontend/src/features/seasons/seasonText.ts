import type { Champions, Standing } from '../../types/f1'
import { fullName } from '../../utils/format'

const ORDER = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth']

// 0.5 becomes "half a point", which decided the season of 1984.
function pointsText(points: number) {
  if (points === 0.5) return 'half a point'
  if (points === 1) return 'one point'
  return `${Number(points.toFixed(2))} points`
}

function winsText(wins: number) {
  if (wins === 0) return 'without a win'
  return wins === 1 ? 'with one win' : `with ${wins} wins`
}

// Tells in a few sentences who won a season and how close it was. The standings are
// in order, and `champions` has the champions of all finished seasons.
export function seasonText(
  year: number,
  drivers: Standing[],
  teams: Standing[],
  raceCount: number,
  champions: Champions[],
) {
  const [first, second] = drivers
  if (!first?.driver || !second?.driver) return ''

  const winner = fullName(first.driver)
  const runnerUp = fullName(second.driver)
  const gap = pointsText(first.points - second.points)

  if (first.round < raceCount) {
    return `After ${first.round} of ${raceCount} races, ${winner} leads the championship, ${gap} ahead of ${runnerUp}.`
  }

  const titles = champions.filter(
    (champion) =>
      champion.year <= year && champion.driver.driver_ref === first.driver?.driver_ref,
  ).length

  const sentences = [
    `${winner} won the championship of ${year} ${winsText(first.wins)} in ${raceCount} races.`,
    `It was the ${ORDER[titles - 1]} title for ${first.driver.surname}.`,
    second.wins > first.wins
      ? `${runnerUp} won more races, ${second.wins} in total, but finished ${gap} behind.`
      : `${runnerUp} finished second, ${gap} behind.`,
    teams.length > 0
      ? `The title for teams went to ${teams[0].constructor.name}.`
      : 'There was no championship for teams yet.',
  ]
  return sentences.join(' ')
}
