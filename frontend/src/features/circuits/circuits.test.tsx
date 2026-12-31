import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderPage } from '../../test/renderPage'

const reims = {
  circuit_ref: 'reims',
  name: 'Reims-Gueux',
  location: 'Reims',
  country: 'France',
}
const monza = {
  circuit_ref: 'monza',
  name: 'Autodromo Nazionale di Monza',
  location: 'Monza',
  country: 'Italy',
}

const fangio = { driver_ref: 'fangio', forename: 'Juan', surname: 'Fangio' }
const fagioli = { driver_ref: 'fagioli', forename: 'Luigi', surname: 'Fagioli' }
const alfa = { constructor_ref: 'alfa', name: 'Alfa Romeo' }
const mercedes = { constructor_ref: 'mercedes', name: 'Mercedes' }

function win(id: number, year: number, driver: typeof fangio, constructor: typeof alfa) {
  return {
    id,
    race_id: year,
    race: { id: year, year, name: 'French Grand Prix' },
    driver,
    constructor,
  }
}

const answers = {
  '/results?page_size=3': [win(1, 1954, fangio, mercedes)],
  '/seasons/1954/races?page_size=100': [
    { id: 1954, name: 'French Grand Prix', circuit: reims },
  ],
  '/circuits?page_size=24': {
    data: [monza, reims],
    pagination: { total_items: 2, total_pages: 1 },
  },
  '/circuits?search=italy&page_size=24': {
    data: [monza],
    pagination: { total_items: 1, total_pages: 1 },
  },
  '/filters': { circuit_countries: ['France', 'Italy'] },
  '/circuits?country=Italy&page_size=24': {
    data: [monza],
    pagination: { total_items: 1, total_pages: 1 },
  },
  '/circuits/reims': reims,
  // Fangio and Fagioli shared the winning car in 1951.
  '/results?circuit=reims&position=1&page_size=100': [
    win(1, 1954, fangio, mercedes),
    win(2, 1951, fagioli, alfa),
    win(3, 1951, fangio, alfa),
  ],
  '/circuits/monza': monza,
  '/results?circuit=monza&position=1&page_size=100': [],
}

test('shows the latest season and all circuits', async () => {
  renderPage('/circuits', answers)

  const link = await screen.findByRole('link', { name: 'Reims-GueuxFrench Grand Prix' })
  expect(link.getAttribute('href')).toBe('/circuits/reims')
  expect(screen.getByRole('link', { name: /Monza, Italy/ })).toBeTruthy()
})

test('finds circuits by country', async () => {
  renderPage('/circuits', answers)

  fireEvent.change(await screen.findByLabelText('Name or place'), {
    target: { value: 'italy' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Search' }))

  expect(await screen.findByText('Results for “italy”')).toBeTruthy()
  expect(screen.queryByText('1954 season')).toBeNull()
})

test('the list can show one country', async () => {
  renderPage('/circuits', answers)

  await screen.findByRole('option', { name: 'Italy' })
  fireEvent.change(screen.getByLabelText('Filter by country'), {
    target: { value: 'Italy' },
  })
  expect(await screen.findByText('Circuits in Italy')).toBeTruthy()
})

test('a circuit shows its races, and a shared win counts as one race', async () => {
  renderPage('/circuits/reims', answers)

  expect(await screen.findByRole('heading', { name: 'Reims-Gueux' })).toBeTruthy()
  const facts = screen.getAllByRole('definition').map((fact) => fact.textContent)
  // Alfa Romeo has one win here, not two, so no team has won twice.
  expect(facts).toEqual(['2', '1951', 'Juan Fangio', '2 wins'])

  const rows = screen.getAllByRole('row').map((row) => row.textContent)
  expect(rows).toEqual([
    'YearRaceWinner',
    '1954French Grand PrixJuan FangioMercedes',
    '1951French Grand PrixLuigi FagioliAlfa RomeoJuan FangioAlfa Romeo',
  ])
  const races = screen.getAllByRole('link', { name: 'French Grand Prix' })
  expect(races[0].getAttribute('href')).toBe('/races/1954')
})

test('a circuit without races says so', async () => {
  renderPage('/circuits/monza', answers)
  expect(
    await screen.findByText('No race has been held at this circuit yet.'),
  ).toBeTruthy()
})
