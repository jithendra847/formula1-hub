import { fireEvent, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderPage } from '../../test/renderPage'

const fangio = { driver_ref: 'fangio', forename: 'Juan', surname: 'Fangio' }
const fagioli = { driver_ref: 'fagioli', forename: 'Luigi', surname: 'Fagioli' }
const alfa = { constructor_ref: 'alfa', name: 'Alfa Romeo' }
const reims = {
  circuit_ref: 'reims',
  name: 'Reims-Gueux',
  location: 'Reims',
  country: 'France',
}

const answers = {
  '/seasons?page_size=100': [
    { id: 2, year: 1952 },
    { id: 1, year: 1951 },
  ],
  '/seasons/1951/races?page_size=100': [
    { id: 10, year: 1951, round: 1, name: 'French Grand Prix', race_date: '1951-07-01', circuit: reims },
    { id: 11, year: 1951, round: 2, name: 'Spanish Grand Prix', race_date: '1951-10-28', circuit: reims },
  ],
  // Fangio and Fagioli really shared this winning car.
  '/results?year=1951&position=1&page_size=100': [
    { id: 1, race_id: 10, driver: fagioli, constructor: alfa },
    { id: 2, race_id: 10, driver: fangio, constructor: alfa },
  ],
  '/standings/1951/drivers': [
    { round: 2, position: 1, position_text: '1', points: 31, wins: 3, driver: fangio, constructor: alfa },
    { round: 2, position: null, position_text: '-', points: 0, wins: 0, driver: fagioli, constructor: alfa },
  ],
  '/standings/1951/constructors': [],
  '/seasons/1952/races?page_size=100': [],
  '/results?year=1952&position=1&page_size=100': [],
  '/standings/1952/drivers': [],
  '/standings/1952/constructors': [],
}

test('the calendar shows each race with its winner', async () => {
  renderPage('/seasons/1951', answers)

  const race = await screen.findByRole('link', { name: /French Grand Prix/ })
  expect(race.textContent).toContain('Luigi Fagioli and Juan Fangio')
  expect(race.getAttribute('href')).toBe('/races/10')

  const nextRace = screen.getByRole('link', { name: /Spanish Grand Prix/ })
  expect(nextRace.textContent).toContain('No result yet')
})

test('a finished season has a champion', async () => {
  renderPage('/seasons/1951', answers)

  expect(await screen.findByText('Drivers’ champion')).toBeTruthy()
  expect(screen.getByText('Alfa Romeo, 31 points, 3 wins')).toBeTruthy()
})

test('a season in progress has a leader, not a champion', async () => {
  const [leader] = answers['/standings/1951/drivers']
  renderPage('/seasons/1951', {
    ...answers,
    '/standings/1951/drivers': [{ ...leader, round: 1 }],
  })

  expect(await screen.findByText('Drivers’ championship leader')).toBeTruthy()
  expect(screen.queryByText('Drivers’ champion')).toBeNull()
})

test('the tabs show both standings', async () => {
  renderPage('/seasons/1951', answers)

  // The menu has a link with the same name.
  const tabs = await screen.findByRole('navigation', { name: 'Season details' })
  fireEvent.click(within(tabs).getByRole('link', { name: 'Drivers' }))
  const rows = await screen.findAllByRole('row')
  expect(rows[1].textContent).toBe('1Juan FangioAlfa Romeo331')
  expect(rows[2].textContent).toBe('–Luigi FagioliAlfa Romeo00')

  fireEvent.click(screen.getByRole('link', { name: 'Constructors' }))
  expect(await screen.findByText(/first held in 1958/)).toBeTruthy()
})

test('/seasons opens the newest season, and another year can be chosen', async () => {
  renderPage('/seasons', answers)

  expect(await screen.findByRole('heading', { name: '1952' })).toBeTruthy()
  expect(screen.queryByLabelText('Go to 1953')).toBeNull()

  fireEvent.change(screen.getByLabelText('Choose a season'), {
    target: { value: '1951' },
  })
  expect(await screen.findByRole('heading', { name: '1951' })).toBeTruthy()
})

test('a new season without results says so', async () => {
  renderPage('/seasons/2027?view=constructors', {
    '/seasons?page_size=100': [{ year: 2027 }, { year: 2026 }],
    '/standings/2027/constructors': [],
  })
  expect(await screen.findByText('There are no results of 2027 yet.')).toBeTruthy()
  expect(screen.queryByText(/1958/)).toBeNull()
})

test('an unknown tab opens the calendar', async () => {
  renderPage('/seasons/1951?view=something', answers)
  const tab = await screen.findByRole('link', { name: 'Calendar' })
  expect(tab.getAttribute('aria-current')).toBe('page')
})

test.each(['/seasons/1949', '/seasons/abc'])('%s does not exist', async (address) => {
  renderPage(address, answers)
  expect(await screen.findByText('This season does not exist')).toBeTruthy()
})

test('a failed request shows an error instead of an empty page', async () => {
  renderPage('/seasons', {
    '/seasons?page_size=100': new Response('', { status: 503 }),
  })
  expect(await screen.findByText('This page could not be loaded')).toBeTruthy()
})
