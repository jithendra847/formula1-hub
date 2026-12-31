import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderPage } from '../../test/renderPage'

const race = {
  id: 7,
  year: 2024,
  round: 21,
  name: 'São Paulo Grand Prix',
  race_date: '2024-11-03',
  circuit: {
    circuit_ref: 'interlagos',
    name: 'Autódromo José Carlos Pace',
    location: 'São Paulo',
    country: 'Brazil',
  },
}

const winner = {
  id: 1,
  race_id: 7,
  driver: { driver_ref: 'max_verstappen', forename: 'Max', surname: 'Verstappen' },
  constructor: { constructor_ref: 'red_bull', name: 'Red Bull' },
  finishing_position: 1,
  position_text: '1',
  grid_position: 17,
  laps_completed: 69,
  points: 26,
  status: 'Finished',
  race_time: '2:06:54.430',
  fastest_lap_rank: 1,
  fastest_lap_time: '1:20.472',
}

const retired = {
  ...winner,
  id: 2,
  driver: { driver_ref: 'sainz', forename: 'Carlos', surname: 'Sainz' },
  constructor: { constructor_ref: 'ferrari', name: 'Ferrari' },
  finishing_position: 17,
  position_text: 'R',
  grid_position: 0,
  laps_completed: 38,
  points: 0,
  status: 'Retired',
  race_time: null,
  fastest_lap_rank: 16,
}

test('shows the race and its results', async () => {
  renderPage('/races/7', { '/races/7': race, '/races/7/results': [winner, retired] })

  expect(await screen.findByRole('heading', { name: race.name })).toBeTruthy()
  expect(screen.getByText(/3 November 2024/)).toBeTruthy()
  expect(screen.getByText('1:20.472')).toBeTruthy()

  const rows = screen.getAllByRole('row')
  expect(rows[1].textContent).toBe('1Max VerstappenRed Bull17692:06:54.43026')
  // A retired car shows RET and the reason, not position 17.
  expect(rows[2].textContent).toBe('RETCarlos SainzFerrari–38Retired0')

  expect(screen.getByRole('link', { name: '2024 season' }).getAttribute('href')).toBe(
    '/seasons/2024',
  )
})

test('a race without results says so', async () => {
  renderPage('/races/7', { '/races/7': race, '/races/7/results': [] })

  expect(await screen.findByText('There are no results for this race yet.')).toBeTruthy()
  expect(screen.queryByText('Winner')).toBeNull()
})

test('an unknown race shows an error', async () => {
  renderPage('/races/99', {})
  expect(await screen.findByText('This data could not be loaded.')).toBeTruthy()
})
