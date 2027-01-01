import { fireEvent, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { renderPage } from '../../test/renderPage'
import type { Career } from '../../types/f1'
import { placesChart, winsChart } from './compareCharts'

// ECharts needs a real browser. The tests check the numbers it receives.
vi.mock('../../components/Chart', () => ({ default: () => <div>chart</div> }))

function season(year: number, position: number | null, wins: number) {
  return { year, position, position_text: String(position), points: 0, wins, constructor: null }
}

const sennaCareer: Career = {
  races: 160,
  wins: 40,
  podiums: 80,
  poles: 64,
  fastest_laps: 0,
  points: 610,
  championship_years: [1991],
  seasons: [season(1991, 1, 7)],
}
const alonsoCareer: Career = {
  races: 400,
  wins: 32,
  podiums: 106,
  poles: 22,
  fastest_laps: 26,
  points: 2385.5,
  championship_years: [],
  // Not in the championship in 1993, and disqualified in 1994.
  seasons: [season(2005, 1, 7), season(1994, null, 1), season(1992, 4, 0)],
}

const senna = { driver_ref: 'senna', forename: 'Ayrton', surname: 'Senna', nationality: 'Brazilian' }
const alonso = { driver_ref: 'alonso', forename: 'Fernando', surname: 'Alonso', nationality: 'Spanish' }
const lotus = { constructor_ref: 'lotus', name: 'Lotus', nationality: 'British' }

function onePage(...data: object[]) {
  return { data, pagination: { total_items: data.length, total_pages: 1 } }
}

const answers = {
  '/results?page_size=3': [{ id: 1, race: { id: 9, year: 2005 }, driver: alonso, constructor: lotus }],
  '/standings/2005/drivers': [{ position: 1, driver: alonso, constructor: lotus, points: 133 }],
  '/standings/2005/constructors': [{ position: 1, constructor: lotus, points: 191 }],
  '/drivers?page_size=24': onePage(alonso, senna),
  '/drivers?search=senna&page_size=24': onePage(senna),
  '/constructors?page_size=24': onePage(lotus),
  '/drivers/senna': senna,
  '/drivers/senna/career': sennaCareer,
  '/drivers/alonso': alonso,
  '/drivers/alonso/career': alonsoCareer,
}

test('two drivers are chosen one after the other', async () => {
  renderPage('/compare', answers)

  // The driver of the latest season comes first.
  fireEvent.click(await screen.findByRole('link', { name: 'Fernando AlonsoLotus' }))
  expect((await screen.findByText(/with one of these names/)).textContent).toBe(
    'Compare Fernando Alonso with one of these names, or start again.',
  )

  fireEvent.change(screen.getByLabelText('Search by name'), { target: { value: 'senna' } })
  fireEvent.click(screen.getByRole('button', { name: 'Search' }))
  await screen.findByText('Results for “senna”')
  fireEvent.click(screen.getByRole('link', { name: 'Ayrton SennaBrazilian' }))

  const title = 'Fernando Alonso and Ayrton Senna'
  expect(await screen.findByRole('heading', { name: title })).toBeTruthy()
})

test('shows both careers next to each other', async () => {
  renderPage('/compare?first=senna&second=alonso', answers)

  await screen.findByRole('table')
  expect(screen.getAllByRole('row').map((row) => row.textContent)).toEqual([
    'TotalAyrton SennaFernando Alonso',
    'Championships119910',
    'Races160400',
    'Wins4025% of all races328% of all races',
    'Podiums80106',
    'Pole positions6440% of all races226% of all races',
    'Fastest lapsUnknownCounted since 200426Counted since 2004',
    'Championship points6102385.5',
  ])
  expect(screen.getAllByText('chart')).toHaveLength(2)
  expect(
    screen.getByRole('link', { name: 'Replace Ayrton Senna' }).getAttribute('href'),
  ).toBe('/compare?view=drivers&first=alonso')
})

test('teams can be compared too', async () => {
  renderPage('/compare?view=constructors', answers)

  const link = await screen.findByRole('link', { name: 'LotusBritish' })
  expect(link.getAttribute('href')).toBe('/compare?view=constructors&first=lotus')
})

test('an unknown name says that the page cannot be loaded', async () => {
  renderPage('/compare?first=senna&second=nobody', answers)
  expect(await screen.findByText('This page could not be loaded')).toBeTruthy()
})

test('the lines have a gap in a year without a place', () => {
  const one = { name: 'Senna', career: sennaCareer }
  const two = { name: 'Alonso', career: alonsoCareer }

  const places = placesChart(one, two)
  expect(places.xAxis.data).toHaveLength(15) // 1991 to 2005
  expect(places.yAxis).toMatchObject({ inverse: true, min: 1 })
  expect(places.series[0].data.slice(0, 4)).toEqual([1, null, null, null])
  expect(places.series[1].data.slice(0, 4)).toEqual([null, 4, null, null])
  expect(winsChart(one, two).series[1].data.slice(0, 4)).toEqual([null, 0, null, 1])
})
