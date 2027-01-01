import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderPage } from '../../test/renderPage'

function session(session_key: number, session_name: string, change = {}) {
  return {
    session_key,
    session_name,
    meeting_key: 1,
    date_start: '2024-03-02T15:00:00Z',
    date_end: '2024-03-02T17:00:00Z',
    is_cancelled: false,
    ...change,
  }
}

const base = '/openf1/sessions'
const answers = {
  '/results?page_size=3': [{ id: 1, race: { id: 9, year: 2024 } }],
  '/openf1/years/2024/meetings': [
    { meeting_key: 1, meeting_name: 'Bahrain Grand Prix', circuit_short_name: 'Sakhir', country_name: 'Bahrain' },
    { meeting_key: 2, meeting_name: 'Future Grand Prix', circuit_short_name: 'X', country_name: 'Y' },
  ],
  '/openf1/years/2024/sessions': [
    session(10, 'Qualifying'),
    session(11, 'Sprint', { is_cancelled: true }),
    session(12, 'Race'),
    session(13, 'Race', { meeting_key: 2, date_end: '2999-01-01T00:00:00Z' }),
  ],
  '/seasons/2024/races?page_size=100': [
    { id: 8, race_date: '2024-03-09' },
    { id: 7, race_date: '2024-03-02' },
  ],
  [`${base}/12/drivers`]: [
    { driver_number: 1, first_name: 'Max', last_name: 'Verstappen', team_name: 'Red Bull' },
    { driver_number: 2, first_name: 'Logan', last_name: 'Sargeant', team_name: 'Williams' },
  ],
  [`${base}/12/results`]: [
    { driver_number: 1, position: 1, number_of_laps: 57, duration: 5504.742, gap_to_leader: 0 },
    { driver_number: 2, position: 2, number_of_laps: 56, duration: null, gap_to_leader: '+1 LAP' },
    { driver_number: 99, position: null, number_of_laps: 3, duration: null, gap_to_leader: null, dnf: true },
  ],
  [`${base}/12/race-control`]: [
    { date: '2024-03-02T15:03:00Z', lap_number: 1, category: 'SafetyCar', flag: null, message: 'SAFETY CAR DEPLOYED' },
    { date: '2024-03-02T15:40:00Z', lap_number: 20, category: 'Flag', flag: 'BLUE', message: 'BLUE FLAG FOR CAR 2' },
    { date: '2024-03-02T16:35:00Z', lap_number: 57, category: 'Flag', flag: 'CHEQUERED', message: 'CHEQUERED FLAG' },
  ],
  [`${base}/10/drivers`]: [],
  [`${base}/10/results`]: [
    { driver_number: 1, position: 1, number_of_laps: 15, duration: [90.031, 89.374, 89.179], gap_to_leader: [0, 0, 0] },
    { driver_number: 2, position: 2, number_of_laps: 6, duration: [90.77, null, null], gap_to_leader: [0.7, null, null] },
  ],
}

function rowTexts() {
  return screen.getAllByRole('row').map((row) => row.textContent)
}

test('lists the finished sessions of the latest season', async () => {
  renderPage('/race-control', answers)

  const race = await screen.findByRole('link', { name: 'Race' })
  expect(race.getAttribute('href')).toBe('/race-control/2024/12')
  expect(screen.getByRole('link', { name: '2024' }).ariaCurrent).toBe('page')
  // Neither the cancelled sprint nor the race that is still to come.
  expect(screen.queryByText('Sprint')).toBeNull()
  expect(screen.queryByText('Future Grand Prix')).toBeNull()
})

test('shows a race result and its race control messages', async () => {
  renderPage('/race-control/2024/12', answers)

  expect(await screen.findByRole('table')).toBeTruthy()
  expect(rowTexts()).toEqual([
    'Pos.DriverLapsTimeGap',
    '1Max VerstappenRed Bull571:31:44.742–',
    '2Logan SargeantWilliams56–+1 LAP',
    'RETCar 993––',
  ])

  fireEvent.click(screen.getByRole('link', { name: 'Race control messages' }))
  const important = await screen.findByText('SAFETY CAR DEPLOYED')
  expect(important.className).toBe('messages__important')
  expect(screen.getByText('CHEQUERED FLAG').className).toBe('')
  expect(screen.queryByText(/BLUE FLAG FOR/)).toBeNull()
  expect(screen.getByText(/Blue flags.*left out \(1\)/)).toBeTruthy()
})

test('links to the lap times and to the results of the weekend', async () => {
  renderPage('/race-control/2024/12', answers)

  const laps = await screen.findByRole('link', { name: 'Lap times and tyres' })
  expect(laps.getAttribute('href')).toBe('/telemetry/2024/12')
  const race = await screen.findByRole('link', { name: 'All results of this weekend' })
  expect(race.getAttribute('href')).toBe('/races/7')
})

test('qualifying shows the time that decided the position', async () => {
  renderPage('/race-control/2024/10', answers)

  expect(await screen.findByRole('table')).toBeTruthy()
  expect(rowTexts()).toEqual(['Pos.DriverLapsTime', '1Car 1151:29.179', '2Car 261:30.770'])
})

test('explains when OpenF1 does not answer, and when a session is unknown', async () => {
  renderPage('/race-control/2024/999', answers)
  expect(await screen.findByText('This session does not exist')).toBeTruthy()
  const link = screen.getByRole('link', { name: 'Choose another session' })
  expect(link.getAttribute('href')).toBe('/race-control')

  renderPage('/race-control?view=2023', answers)
  expect(await screen.findByText(/OpenF1 may be busy/)).toBeTruthy()
})
