import { fireEvent, screen } from '@testing-library/react'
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

// A race before 1994 has only a result.
const onlyRace = {
  '/races/7': race,
  '/races/7/results': [winner, retired],
  '/races/7/qualifying': [],
  '/races/7/sprint': [],
  '/races/7/pit-stops': [],
}

const everything = {
  ...onlyRace,
  '/races/7/qualifying': [
    { ...retired, position: 1, q1_time: '1:28.1', q2_time: '1:24.2', q3_time: '1:23.3' },
    { ...winner, position: 17, q1_time: '1:28.5', q2_time: null, q3_time: null },
  ],
  '/races/7/sprint': [{ ...winner, points: 8, race_time: '29:46.045' }],
  '/races/7/pit-stops': [
    { id: 1, driver: winner.driver, lap: 28, duration_seconds: 23.638 },
    { id: 2, driver: winner.driver, lap: 32, duration_seconds: 1937.2 },
  ],
}

function rowTexts() {
  return screen.getAllByRole('row').map((row) => row.textContent)
}

test('shows the race and its results', async () => {
  renderPage('/races/7', onlyRace)

  expect(await screen.findByRole('table')).toBeTruthy()
  expect(screen.getByRole('heading', { name: race.name })).toBeTruthy()
  // With only a result there is nothing to switch between.
  expect(screen.queryByRole('navigation', { name: 'Race details' })).toBeNull()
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

test('links to the season charts and to the OpenF1 pages of the race', async () => {
  function session(session_key: number, session_name: string, date_start: string) {
    return { session_key, session_name, date_start, is_cancelled: false }
  }
  renderPage('/races/7', {
    ...onlyRace,
    '/openf1/years/2024/sessions': [
      session(70, 'Race', '2024-10-27T20:00:00Z'), // the week before
      session(71, 'Sprint', '2024-11-02T14:00:00Z'),
      session(72, 'Race', '2024-11-04T06:00:00Z'), // a night race, one day later in UTC
    ],
  })

  const laps = await screen.findByRole('link', { name: 'Lap times and tyres' })
  expect(laps.getAttribute('href')).toBe('/telemetry/2024/72')
  const messages = screen.getByRole('link', { name: 'Race control messages' })
  expect(messages.getAttribute('href')).toBe('/race-control/2024/72?view=messages')
  const charts = screen.getByRole('link', { name: 'Season charts' })
  expect(charts.getAttribute('href')).toBe('/analytics/2024')
})

test('a race without results says so', async () => {
  renderPage('/races/7', { ...onlyRace, '/races/7/results': [] })

  expect(await screen.findByText('There are no results for this race yet.')).toBeTruthy()
  expect(screen.queryByText('Winner')).toBeNull()
})

test('an unknown race says that it does not exist', async () => {
  renderPage('/races/99', {})
  const title = 'This page does not exist'
  expect(await screen.findByRole('heading', { name: title })).toBeTruthy()
  expect(document.title).toBe(`${title} | F1 Hub`)
})

test('shows qualifying, the sprint and pit stops in tabs', async () => {
  renderPage('/races/7', everything)

  fireEvent.click(await screen.findByRole('link', { name: 'Qualifying' }))
  // The last time is repeated in a column that only phones show.
  expect(rowTexts()).toEqual([
    'Pos.DriverQ1Q2Q3Time',
    '1Carlos SainzFerrari1:28.11:24.21:23.31:23.3',
    '17Max VerstappenRed Bull1:28.5––1:28.5',
  ])

  fireEvent.click(screen.getByRole('link', { name: 'Sprint' }))
  expect(rowTexts()[1]).toBe('1Max VerstappenRed Bull176929:46.0458')

  fireEvent.click(screen.getByRole('link', { name: 'Pit stops' }))
  expect(rowTexts()).toEqual([
    'Pos.DriverStops',
    '1Max VerstappenRed BullLap 28 23.6 sLap 32 32 min',
    'RETCarlos SainzFerrari',
  ])
})

test('older qualifying has one time for each driver', async () => {
  renderPage('/races/7?view=qualifying', {
    ...onlyRace,
    '/races/7/qualifying': [
      { ...winner, position: 1, q1_time: '1:15.962', q2_time: null, q3_time: null },
    ],
  })

  expect(await screen.findByRole('table')).toBeTruthy()
  expect(rowTexts()).toEqual(['Pos.DriverTime', '1Max VerstappenRed Bull1:15.962'])
})

test('an address for a missing part shows the race result', async () => {
  renderPage('/races/7?view=sprint', onlyRace)

  expect(await screen.findByRole('table')).toBeTruthy()
  expect(rowTexts()[0]).toBe('Pos.DriverGridLapsTime or statusPoints')
})

test('the map shows the DRS zones of the year of the race', async () => {
  const map = {
    viewBox: '0 0 500 500',
    path: 'M0 0L100 0L100 100Z',
    start: { x: 50, y: 0, angle: 0 },
    drs: { 2024: ['M10 0L40 0'], 2025: ['M10 0L45 0', 'M100 20L100 80'] },
  }
  renderPage('/races/7', { ...onlyRace, '/circuit-maps/interlagos-2.json': map })

  const drawing = await screen.findByRole('img', { name: 'Map of Autódromo José Carlos Pace' })
  expect(drawing.querySelectorAll('.circuit-map__drs')).toHaveLength(1)
  expect(screen.getByText('DRS zone in 2024')).toBeTruthy()
})
