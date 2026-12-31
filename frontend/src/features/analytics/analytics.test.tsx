import { screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { renderPage } from '../../test/renderPage'
import type { SeasonEntry } from '../../types/f1'
import { placesGained, podiumsChart, pointsChart } from './charts'

// ECharts needs a real browser. The tests check the numbers it receives.
vi.mock('../../components/Chart', () => ({ default: () => <div>chart</div> }))

type Numbers = Partial<Omit<SeasonEntry, 'driver' | 'constructor'>>

function entry(surname: string, change: Numbers = {}): SeasonEntry {
  return {
    position: 1,
    official_points: 50,
    wins: 1,
    driver: { driver_ref: surname.toLowerCase(), forename: 'Anna', surname },
    constructor: { constructor_ref: 'mercedes', name: 'Mercedes' },
    points_by_round: [25, 50],
    podiums: 2,
    average_start: 4.4,
    average_finish: 2.1,
    ...change,
  }
}

const champion = entry('Winner')
const second = entry('Second', {
  position: 2,
  official_points: 30,
  wins: 0,
  points_by_round: [18, 33],
  podiums: 3,
  average_start: 2,
  average_finish: 3.5,
})
const last = entry('Last', {
  position: null,
  official_points: 0,
  wins: 0,
  points_by_round: [0, 0],
  podiums: 0,
  average_start: null,
  average_finish: null,
})
const season = { races: ['First Grand Prix', 'Last Grand Prix'], entries: [champion, second, last] }

test('the charts show the right numbers in the right order', () => {
  const lines = pointsChart(season).series
  expect(lines.map((line) => [line.name, line.data])).toEqual([
    ['A. Winner', [25, 50]],
    ['A. Second', [18, 33]],
    ['A. Last', [0, 0]],
  ])
  expect(lines[0].color).not.toBe(lines[1].color)

  // Most podiums first, and nobody without one.
  const podiums = podiumsChart(season.entries)
  expect(podiums.yAxis.data).toEqual(['A. Second', 'A. Winner'])
  expect(podiums.series.map((part) => part.data)).toEqual([[0, 1], [3, 1]])

  expect(placesGained(season.entries)).toEqual([
    { name: 'A. Winner', gained: 2.3 },
    { name: 'A. Second', gained: -1.5 },
  ])
})

const answers = {
  '/seasons?page_size=100': [{ id: 2, year: 1960 }, { id: 1, year: 1950 }],
  '/analytics/1960/drivers': season,
  '/analytics/1950/constructors': { races: ['First Grand Prix'], entries: [] },
}

test('shows the newest season with charts and all numbers', async () => {
  renderPage('/analytics', answers)

  expect(await screen.findAllByText('chart')).toHaveLength(3)
  expect(screen.getAllByRole('row').map((row) => row.textContent)).toEqual([
    'Pos.NamePointsWinsPodiumsStartFinish',
    '1Anna Winner50124.42.1',
    '2Anna Second30032.03.5',
    '–Anna Last000––',
  ])
  expect(screen.getByRole('link', { name: 'Anna Winner' }).getAttribute('href')).toBe(
    '/drivers/winner',
  )
  // Second scored 33 points, but only 30 counted.
  expect(screen.getByText(/Some official totals are lower/)).toBeTruthy()
})

test('explains a season without a constructors’ championship', async () => {
  renderPage('/analytics/1950?view=constructors', answers)
  expect(await screen.findByText('It was first held in 1958.')).toBeTruthy()
})

test('explains an unknown season', async () => {
  renderPage('/analytics/1949', answers)
  expect(await screen.findByText('This season does not exist.')).toBeTruthy()
})
