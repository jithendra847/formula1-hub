import { fireEvent, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { renderPage } from '../../test/renderPage'
import { finishersChart, winnersChart } from './trendCharts'

// ECharts needs a real browser. The tests check the numbers it receives.
vi.mock('../../components/Chart', () => ({ default: () => <div>chart</div> }))

function driver(forename: string, surname: string) {
  return { driver_ref: surname.toLowerCase(), forename, surname }
}

const hamilton = driver('Lewis', 'Hamilton')
const schumacher = driver('Michael', 'Schumacher')
const fangio = driver('Juan', 'Fangio')
const mercedes = { constructor_ref: 'mercedes', name: 'Mercedes' }

const trends = [
  { year: 1950, races: 7, winners: 3, starts: 150, finishes: 80 },
  { year: 1951, races: 8, winners: 5, starts: 200, finishes: 100 },
]

const answers = {
  '/history/trends': trends,
  '/history/champions': [
    { year: 2020, driver: hamilton, driver_team: mercedes, constructor: mercedes },
    { year: 1955, driver: fangio, driver_team: mercedes, constructor: null },
  ],
  '/history/records/drivers': {
    titles: [
      { driver: hamilton, constructor: null, count: 7 },
      { driver: schumacher, constructor: null, count: 7 },
      { driver: fangio, constructor: null, count: 5 },
    ],
    wins: [{ driver: hamilton, constructor: null, count: 106 }],
    podiums: [],
    races: [],
  },
  '/history/records/constructors': {
    titles: [{ driver: null, constructor: mercedes, count: 9 }],
    wins: [],
    podiums: [],
    races: [],
  },
}

function itemTexts() {
  const lists = screen.getAllByRole('list').filter((list) => list.tagName === 'OL')
  return [...lists[0].children].map((item) => item.textContent)
}

test('opens with the story of Formula 1', async () => {
  renderPage('/history', answers)

  expect(await screen.findByText('The 1950s: the beginning')).toBeTruthy()
})

test('lists the champions of every season', async () => {
  renderPage('/history?view=champions', answers)

  expect(await screen.findByRole('table')).toBeTruthy()
  expect(screen.getAllByRole('row').map((row) => row.textContent)).toEqual([
    'YearDrivers’ championConstructors’ champion',
    '2020Lewis HamiltonMercedesMercedes',
    '1955Juan FangioMercedesFirst held in 1958',
  ])
  expect(screen.getByRole('link', { name: '1955' }).getAttribute('href')).toBe(
    '/seasons/1955',
  )
})

test('drivers with the same number share a place in the records', async () => {
  renderPage('/history', answers)
  fireEvent.click(await screen.findByRole('link', { name: 'Driver records' }))

  expect(await screen.findByText('Titles')).toBeTruthy()
  expect(itemTexts()).toEqual(['1Lewis Hamilton7', '1Michael Schumacher7', '3Juan Fangio5'])
})

test('team records link to the teams', async () => {
  renderPage('/history?view=constructors', answers)

  const link = await screen.findByRole('link', { name: 'Mercedes' })
  expect(link.getAttribute('href')).toBe('/teams/mercedes')
  expect(screen.getByText(/numbers are not added together/)).toBeTruthy()
})

test('the trends have two charts with the right numbers', async () => {
  renderPage('/history?view=trends', answers)
  expect(await screen.findAllByText('chart')).toHaveLength(2)

  expect(finishersChart(trends).series[0].data).toEqual([53, 50])
  expect(winnersChart(trends).series.map((line) => line.data)).toEqual([[3, 5], [7, 8]])
})
