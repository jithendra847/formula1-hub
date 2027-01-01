import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderPage } from '../../test/renderPage'

function driver(number: number) {
  return { driver_ref: `d${number}`, forename: 'Driver', surname: `No${number}`, nationality: 'British' }
}

function list(data: unknown[], total_items = data.length) {
  return { data, pagination: { total_items, total_pages: 1 } }
}

const brabham = { constructor_ref: 'brabham', name: 'Brabham', nationality: 'British' }
const spa = { circuit_ref: 'spa', name: 'Spa-Francorchamps', location: 'Spa', country: 'Belgium' }

const answers = {
  '/seasons?page_size=100': [{ year: 1977 }, { year: 1976 }],
  '/drivers?search=ham&page_size=24': list(Array.from({ length: 14 }, (_, index) => driver(index + 1))),
  '/constructors?search=ham&page_size=24': list([brabham]),
  '/circuits?search=ham&page_size=24': list([spa]),
  '/drivers?search=1976+season&page_size=24': list([]),
  '/constructors?search=1976+season&page_size=24': list([]),
  '/circuits?search=1976+season&page_size=24': list([]),
  '/drivers?search=xyz&page_size=24': list([]),
  '/constructors?search=xyz&page_size=24': list([]),
  '/circuits?search=xyz&page_size=24': list([]),
  '/drivers?search=busy&page_size=24': new Response('', { status: 503 }),
}

function address(name: string) {
  return screen.getByRole('link', { name }).getAttribute('href')
}

test('the search box in the menu finds drivers, teams and circuits', async () => {
  renderPage('/', answers)

  const box = screen.getByLabelText('Search drivers, teams, circuits and seasons')
  fireEvent.change(box, { target: { value: ' ham ' } })
  fireEvent.submit(screen.getByRole('search'))

  expect(await screen.findByText('16 results for “ham”')).toBeTruthy()
  expect(address('Driver No12British')).toBe('/drivers/d12')
  expect(address('BrabhamBritish')).toBe('/teams/brabham')
  expect(address('Spa-FrancorchampsSpa, Belgium')).toBe('/circuits/spa')
  // Only twelve are shown. The driver page has the rest.
  expect(screen.queryByText('Driver No13')).toBeNull()
  expect(address('See all 14 drivers')).toBe('/drivers?search=ham')
})

test('finds a season by its year', async () => {
  renderPage('/search?q=1976+season', answers)

  expect(await screen.findByText('1 result for “1976 season”')).toBeTruthy()
  expect(address('1976 seasonRaces and standings')).toBe('/seasons/1976')
  expect(screen.queryByText('Drivers', { selector: 'h2' })).toBeNull()
})

test('says when nothing was found, typed or loaded', async () => {
  renderPage('/search?q=xyz', answers)
  expect(await screen.findByText('Nothing found.')).toBeTruthy()

  renderPage('/search', answers)
  expect(await screen.findByText('Type a name or a year in the search box.')).toBeTruthy()

  renderPage('/search?q=busy', answers)
  expect(await screen.findByText('This page could not be loaded')).toBeTruthy()
})
