import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderPage } from '../../test/renderPage'

const senna = {
  driver_ref: 'senna',
  forename: 'Ayrton',
  surname: 'Senna',
  nationality: 'Brazilian',
  date_of_birth: '1960-03-21',
  permanent_number: 12,
  profile_url: 'https://en.wikipedia.org/wiki/Ayrton_Senna',
}
const prost = { ...senna, driver_ref: 'prost', forename: 'Alain', surname: 'Prost', nationality: 'French' }
const mclaren = { constructor_ref: 'mclaren', name: 'McLaren' }

const answers = {
  '/results?page_size=3': [{ id: 1, race: { id: 9, year: 1988 }, driver: prost, constructor: mclaren }],
  '/standings/1988/drivers': [
    { round: 16, position: 1, position_text: '1', points: 90, wins: 8, driver: senna, constructor: mclaren },
  ],
  '/drivers?page_size=24': {
    data: [prost],
    pagination: { total_items: 25, total_pages: 2 },
  },
  '/drivers?page=2&page_size=24': {
    data: [senna],
    pagination: { total_items: 25, total_pages: 2 },
  },
  '/drivers?search=senna&page_size=24': {
    data: [senna],
    pagination: { total_items: 1, total_pages: 1 },
  },
  '/filters': { driver_nationalities: ['Brazilian', 'French'] },
  '/drivers?nationality=Brazilian&page_size=24': {
    data: [senna],
    pagination: { total_items: 30, total_pages: 2 },
  },
  '/drivers?nationality=Brazilian&sort_by=date_of_birth&order=desc&page_size=24': {
    data: [senna],
    pagination: { total_items: 30, total_pages: 2 },
  },
  '/drivers?nationality=Brazilian&sort_by=date_of_birth&order=desc&search=senna&page_size=24': {
    data: [senna],
    pagination: { total_items: 1, total_pages: 1 },
  },
  '/drivers?search=nobody&page_size=24': {
    data: [],
    pagination: { total_items: 0, total_pages: 0 },
  },
  '/drivers/senna': senna,
  '/drivers/senna/career': {
    races: 161,
    wins: 41,
    podiums: 80,
    poles: 65,
    fastest_laps: 0,
    points: 610,
    championship_years: [1988],
    seasons: [
      { year: 1989, position_text: '2', points: 60, wins: 6, constructor: mclaren },
      { year: 1988, position_text: '1', points: 90, wins: 8, constructor: mclaren },
    ],
  },
}

function searchFor(text: string) {
  const input = screen.getByLabelText('Search by name')
  fireEvent.change(input, { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Search' }))
}

test('shows the latest season and all drivers', async () => {
  renderPage('/drivers', answers)

  expect(await screen.findByRole('heading', { name: '1988 season1' })).toBeTruthy()
  const link = await screen.findByRole('link', { name: 'Ayrton SennaMcLaren' })
  expect(link.getAttribute('href')).toBe('/drivers/senna')
  expect(screen.getByRole('link', { name: 'Alain ProstFrench' })).toBeTruthy()
})

test('finds a driver by name', async () => {
  renderPage('/drivers', answers)

  await screen.findByText('All drivers since 1950')
  searchFor(' senna ')

  expect(await screen.findByText('Results for “senna”')).toBeTruthy()
  expect(await screen.findByRole('link', { name: 'Ayrton SennaBrazilian' })).toBeTruthy()
  expect(screen.queryByText('1988 season')).toBeNull()
})

test('says so when nobody is found', async () => {
  renderPage('/drivers?search=nobody', answers)

  expect(await screen.findByText('Nothing found.')).toBeTruthy()
  expect(screen.getByLabelText<HTMLInputElement>('Search by name').value).toBe('nobody')
})

test('filter, order and search work together', async () => {
  renderPage('/drivers?page=2', answers)

  function choose(label: string, value: string) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  }

  // The choices arrive a moment after the page.
  await screen.findByRole('option', { name: 'Brazilian' })
  choose('Filter by nationality', 'Brazilian')
  expect(await screen.findByText('Brazilian drivers')).toBeTruthy()
  // A new list starts at its first page.
  expect(await screen.findByText('Page 1 of 2')).toBeTruthy()

  choose('Order', 'date_of_birth desc')
  expect(
    await screen.findByRole('link', { name: 'Ayrton SennaBorn 21 March 1960' }),
  ).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Next' }).getAttribute('href')).toBe(
    '/drivers?nationality=Brazilian&sort_by=date_of_birth&order=desc&page=2',
  )

  searchFor('senna')
  expect(await screen.findByText('Results for “senna”')).toBeTruthy()
  const filter = screen.getByLabelText<HTMLSelectElement>('Filter by nationality')
  expect(filter.value).toBe('Brazilian')
})

test('the next page can be opened', async () => {
  renderPage('/drivers', answers)

  fireEvent.click(await screen.findByRole('link', { name: 'Next' }))
  expect(await screen.findByText('Page 2 of 2')).toBeTruthy()
  expect(await screen.findByRole('link', { name: 'Ayrton SennaBrazilian' })).toBeTruthy()
  expect(screen.queryByRole('link', { name: 'Next' })).toBeNull()
})

test('a profile shows the career and every season', async () => {
  renderPage('/drivers/senna', answers)

  expect(await screen.findByRole('heading', { name: 'Ayrton Senna' })).toBeTruthy()
  expect(screen.getByText('Born 21 March 1960')).toBeTruthy()
  expect(screen.getByText('41')).toBeTruthy()
  expect(screen.getByText('65')).toBeTruthy()
  expect(screen.getByText('Unknown')).toBeTruthy() // fastest laps before 2004
  expect(screen.getByText('Car number 12')).toBeTruthy()

  const links = ['Compare with another driver', 'Read more on Wikipedia'].map((name) =>
    screen.getByRole('link', { name }).getAttribute('href'),
  )
  expect(links).toEqual(['/compare?first=senna', senna.profile_url])

  const rows = screen.getAllByRole('row')
  expect(rows[1].textContent).toBe('1989McLaren2660')
  expect(rows[2].textContent).toBe('1988McLaren1890')
  // Only the championship season stands out.
  expect(rows[1].className).toBe('')
  expect(rows[2].className).toBe('data-table__row--first')
})

test('a driver without races has a profile too', async () => {
  renderPage('/drivers/senna', {
    ...answers,
    '/drivers/senna/career': { ...answers['/drivers/senna/career'], races: 0, championship_years: [], seasons: [] },
  })
  expect(await screen.findByText('There are no race results for this driver.')).toBeTruthy()
})
