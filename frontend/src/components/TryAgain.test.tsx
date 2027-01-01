import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderPage } from '../test/renderPage'

const senna = { driver_ref: 'senna', forename: 'Ayrton', surname: 'Senna', nationality: 'Brazilian' }

const busy = new Response('', { status: 503 })

test('a list shows placeholders, then an error, and can be loaded again', async () => {
  const path = '/drivers?page_size=24'
  const answers: Record<string, unknown> = { [path]: busy }
  renderPage('/drivers', answers)
  expect(screen.getByText('Loading drivers…')).toBeTruthy()
  expect(await screen.findByText('This page could not be loaded')).toBeTruthy()

  // The server works again.
  answers[path] = {
    data: [senna],
    pagination: { total_items: 1, total_pages: 1 },
  }
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Ayrton Senna')).toBeTruthy()
  expect(screen.queryByText('This page could not be loaded')).toBeNull()
})

test('a name that does not exist has no button to try again', async () => {
  renderPage('/drivers/nobody', {})
  expect(await screen.findByText('This page does not exist')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
})
