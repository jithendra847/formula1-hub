import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderPage } from '../../test/renderPage'

const lotus = { constructor_ref: 'team_lotus', name: 'Team Lotus', nationality: 'British' }
const kuzma = { constructor_ref: 'kuzma', name: 'Kuzma', nationality: 'American' }
const clark = { driver_ref: 'clark', forename: 'Jim', surname: 'Clark' }
const andretti = { driver_ref: 'mario_andretti', forename: 'Mario', surname: 'Andretti' }
const reutemann = { driver_ref: 'reutemann', forename: 'Carlos', surname: 'Reutemann' }

const answers = {
  '/results?page_size=3': [{ id: 1, race: { id: 9, year: 1978 }, driver: clark, constructor: lotus }],
  '/standings/1978/constructors': [
    { round: 16, position: 1, position_text: '1', points: 86, wins: 8, constructor: lotus },
  ],
  '/constructors?page_size=24': {
    data: [kuzma, lotus],
    pagination: { total_items: 2, total_pages: 1 },
  },
  '/constructors?search=lotus&page_size=24': {
    data: [lotus],
    pagination: { total_items: 1, total_pages: 1 },
  },
  '/constructors/team_lotus': lotus,
  '/constructors/team_lotus/career': {
    races: 390,
    wins: 45,
    podiums: 114,
    poles: 102,
    fastest_laps: 0,
    points: 995,
    championship_years: [1978],
    seasons: [
      { year: 1979, position_text: '4', points: 39, wins: 0, constructor: lotus },
      { year: 1978, position_text: '1', points: 86, wins: 8, constructor: lotus },
    ],
  },
  '/results?constructor=team_lotus&year=1979&page_size=100': [
    { id: 4, driver: andretti },
    { id: 3, driver: reutemann },
    { id: 2, driver: andretti },
  ],
  '/constructors/kuzma': kuzma,
  '/constructors/kuzma/career': {
    races: 10,
    wins: 1,
    podiums: 3,
    poles: 1,
    fastest_laps: 0,
    points: 0,
    championship_years: [],
    seasons: [],
  },
}

test('shows the latest season and all teams', async () => {
  renderPage('/teams', answers)

  const link = await screen.findByRole('link', { name: 'Team Lotus86 points' })
  expect(link.getAttribute('href')).toBe('/teams/team_lotus')
  expect(screen.getByRole('link', { name: 'KuzmaAmerican' })).toBeTruthy()
})

test('finds a team by name', async () => {
  renderPage('/teams', answers)

  fireEvent.change(await screen.findByLabelText('Search by name'), {
    target: { value: 'lotus' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Search' }))

  expect(await screen.findByText('Results for “lotus”')).toBeTruthy()
  expect(screen.queryByText('1978 season')).toBeNull()
})

test('a profile shows the totals and every season', async () => {
  renderPage('/teams/team_lotus', answers)

  expect(await screen.findByRole('heading', { name: 'Team Lotus' })).toBeTruthy()
  expect(screen.getByText('45')).toBeTruthy()

  const rows = screen.getAllByRole('row')
  expect(rows[0].textContent).toBe('SeasonPos.WinsPoints')
  expect(rows[2].textContent).toBe('19781886')
  expect(rows[2].className).toBe('data-table__row--first')
  expect(screen.getByRole('link', { name: '1978' }).getAttribute('href')).toBe(
    '/seasons/1978?view=constructors',
  )
})

test('a profile lists each driver of the latest season once', async () => {
  renderPage('/teams/team_lotus', answers)

  expect(await screen.findByRole('heading', { name: 'Drivers in 19792' })).toBeTruthy()
  expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    'Mario Andretti',
    'Carlos Reutemann',
  ])
})

test('explains why a team has no seasons', async () => {
  renderPage('/teams/kuzma', answers)
  expect(await screen.findByText(/first held in 1958/)).toBeTruthy()
})
