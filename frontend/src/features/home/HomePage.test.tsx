import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderPage } from '../../test/renderPage'
import { formatSessionTime } from '../../utils/format'

const hunt = { driver_ref: 'hunt', forename: 'James', surname: 'Hunt' }
const andretti = { driver_ref: 'mario_andretti', forename: 'Mario', surname: 'Andretti' }
const mclaren = { constructor_ref: 'mclaren', name: 'McLaren' }
const lotus = { constructor_ref: 'team_lotus', name: 'Team Lotus' }
const race = {
  id: 50,
  year: 1976,
  round: 16,
  name: 'Japanese Grand Prix',
  race_date: '1976-10-24',
}

const answers = {
  '/results?page_size=3': [
    { id: 1, race, driver: andretti, constructor: lotus, finishing_position: 1, position_text: '1', grid_position: 1, laps_completed: 73, points: 9, race_time: '1:43:58.860' },
    { id: 2, race, driver: hunt, constructor: mclaren, finishing_position: 3, position_text: '3', grid_position: 2, laps_completed: 72, points: 4, status: '+1 Lap' },
  ],
  '/seasons/1976/races?page_size=100': [race],
  '/standings/1976/constructors': [],
  '/standings/1976/drivers': [
    { round: 16, position: 1, position_text: '1', points: 69, wins: 6, driver: hunt, constructor: mclaren },
    ...['Lauda', 'Scheckter', 'Depailler'].map((surname, index) => ({
      round: 16,
      position: index + 2,
      position_text: String(index + 2),
      points: 60 - index,
      wins: 0,
      driver: { driver_ref: surname, forename: 'X', surname },
      constructor: lotus,
    })),
  ],
}

test('shows the latest race and the season it belongs to', async () => {
  renderPage('/', answers)

  expect(await screen.findByRole('heading', { name: 'Japanese Grand Prix' })).toBeTruthy()
  expect(screen.getByText('Latest race, 24 October 1976')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Full race results' }).getAttribute('href')).toBe(
    '/races/50',
  )

  // The same year appears in the menu and in the panel.
  expect(screen.getByText('1976 SEASON')).toBeTruthy()
  expect(await screen.findByText('Drivers’ champion')).toBeTruthy()
  expect(screen.getByText('McLaren, 69 points, 6 wins')).toBeTruthy()
})

test('shows only the first three of the championship', async () => {
  renderPage('/', answers)

  expect(await screen.findByText('X Scheckter')).toBeTruthy()
  expect(screen.queryByText('X Depailler')).toBeNull()
})

test('still opens when the data cannot be loaded', async () => {
  renderPage('/', {})

  expect(await screen.findByText('This data could not be loaded.')).toBeTruthy()
  expect(screen.getByText(/From the opening lights/)).toBeTruthy()
  expect(screen.queryByText(/\d{4} SEASON/)).toBeNull()
})

// A session that starts in the given number of minutes.
function session(id: number, name: string, minutes: number) {
  return {
    id,
    event_name: 'Bahrain Grand Prix',
    circuit: 'Sakhir',
    country: 'Bahrain',
    name,
    starts_at: new Date(Date.now() + minutes * 60_000 + 30_000).toISOString(),
    imported_at: '2026-12-31T08:00:00Z',
  }
}

test('counts down to the next race and lists its sessions', async () => {
  const practice = session(1, 'Practice 1', -60)
  const qualifying = session(2, 'Qualifying', 60)
  const nextRace = session(3, 'Race', 3 * 1440 + 2 * 60 + 5)
  renderPage('/', { ...answers, '/schedule/next-race': [practice, qualifying, nextRace] })

  expect(await screen.findByRole('heading', { name: 'Bahrain Grand Prix' })).toBeTruthy()
  expect(screen.getByRole('timer').textContent).toMatch(/^3Days2Hours5Minutes\d+Seconds$/)

  const items = screen.getAllByRole('listitem').map((item) => item.textContent)
  expect(items).toEqual([
    `Practice 1${formatSessionTime(practice.starts_at)}`,
    `QualifyingNext${formatSessionTime(qualifying.starts_at)}`,
    `Race${formatSessionTime(nextRace.starts_at)}`,
  ])
  expect(screen.getByText(/updated 31 December 2026/)).toBeTruthy()
})

test('stops counting when the race should have started', async () => {
  renderPage('/', { ...answers, '/schedule/next-race': [session(1, 'Race', -10)] })

  expect(await screen.findByText('The race should have started.')).toBeTruthy()
  expect(screen.queryByRole('timer')).toBeNull()
})

test('leaves the next race out when none is planned', async () => {
  renderPage('/', { ...answers, '/schedule/next-race': [] })

  expect(await screen.findByRole('heading', { name: 'Japanese Grand Prix' })).toBeTruthy()
  expect(screen.queryByText(/Next race/)).toBeNull()
})
