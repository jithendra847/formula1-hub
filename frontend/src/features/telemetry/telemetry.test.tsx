import { fireEvent, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { renderPage } from '../../test/renderPage'
import type { Lap } from '../../types/openf1'
import { fastestLaps, lapsChart } from './laps'

// ECharts needs a real browser. The tests check the numbers it receives.
vi.mock('../../components/Chart', () => ({
  default: ({ option }: { option: ReturnType<typeof lapsChart> }) => (
    <div>chart of {option.series.map((line) => line.name).join(' and ')}</div>
  ),
}))

function driver(driver_number: number, first_name: string, last_name: string) {
  return { driver_number, first_name, last_name, team_name: 'Team' }
}

function lap(driver_number: number, lap_number: number, lap_duration: number | null): Lap {
  return {
    driver_number,
    lap_number,
    lap_duration,
    duration_sector_1: 30.1,
    duration_sector_2: null,
    duration_sector_3: 25,
  }
}

const max = driver(1, 'Max', 'Verstappen')
const lando = driver(4, 'Lando', 'Norris')
const oscar = driver(81, 'Oscar', 'Piastri')
const laps = [
  lap(1, 1, 95),
  lap(1, 2, 90),
  lap(1, 3, 112), // a pit stop
  lap(4, 1, null),
  lap(4, 2, 91),
  lap(81, 1, 89),
]

test('the chart compares two drivers and leaves out slow laps', () => {
  const chart = lapsChart(laps, max, lando)

  expect(chart.xAxis.data).toEqual(['Lap 1', 'Lap 2', 'Lap 3'])
  expect(chart.series.map((line) => [line.name, line.data])).toEqual([
    ['Max Verstappen', [95, 90, null]],
    ['Lando Norris', [null, 91, null]],
  ])
  expect(chart.tooltip.valueFormatter(90)).toBe('1:30.000')
  expect(chart.yAxis.axisLabel.formatter(90)).toBe('1:30')
  expect(lapsChart([], max, lando).xAxis.data).toEqual([])
})

test('finds the fastest lap of each driver', () => {
  expect(fastestLaps(laps).map((x) => [x.driver_number, x.lap_duration])).toEqual([
    [81, 89],
    [1, 90],
    [4, 91],
  ])
})

const answers = {
  '/openf1/years/2024/meetings': [
    { meeting_key: 1, meeting_name: 'Bahrain Grand Prix', circuit_short_name: 'Sakhir', country_name: 'Bahrain' },
  ],
  '/openf1/years/2024/sessions': [
    { session_key: 12, session_name: 'Race', meeting_key: 1, date_start: '2024-03-02T15:00:00Z', date_end: '2024-03-02T17:00:00Z', is_cancelled: false },
  ],
  '/openf1/sessions/12/drivers': [max, lando, oscar],
  '/openf1/sessions/12/results': [{ driver_number: 4 }, { driver_number: 1 }, { driver_number: 81 }],
  '/telemetry/12/laps': laps,
  '/telemetry/12/stints': [
    { driver_number: 4, stint_number: 1, lap_start: 1, lap_end: 20, compound: 'SOFT', tyre_age_at_start: 3 },
    { driver_number: 4, stint_number: 2, lap_start: 21, lap_end: 50, compound: 'HARD', tyre_age_at_start: 0 },
    { driver_number: 1, stint_number: 1, lap_start: 1, lap_end: 2, compound: 'TEST_UNKNOWN', tyre_age_at_start: null },
  ],
}

test('compares the best two drivers, and any others by choice', async () => {
  renderPage('/telemetry/2024/12', answers)

  expect(await screen.findByText('chart of Lando Norris and Max Verstappen')).toBeTruthy()
  expect(screen.getAllByRole('row').map((row) => row.textContent).slice(0, 2)).toEqual([
    'Pos.DriverLapSector 1Sector 2Sector 3Time',
    '1Oscar PiastriTeam130.100–25.0001:29.000',
  ])

  fireEvent.change(screen.getByLabelText('Second driver'), { target: { value: '81' } })
  expect(await screen.findByText('chart of Lando Norris and Oscar Piastri')).toBeTruthy()
})

test('shows the tyres of each driver', async () => {
  renderPage('/telemetry/2024/12?view=tyres', answers)

  // Only one driver changed tyres.
  expect(await screen.findByText('New tyres on lap 21')).toBeTruthy()

  const soft = await screen.findByLabelText('Soft, laps 1 to 20, 3 laps old at the start')
  expect(soft.textContent).toBe('S')
  expect(soft.style.width).toBe('calc(40% - 2px)')
  const hard = screen.getByLabelText('Hard, laps 21 to 50')
  expect(hard.style.left).toBe('40%')
  // Two of 50 laps: too short for a letter.
  expect(screen.getByLabelText('Unknown, laps 1 to 2').textContent).toBe('')
})
