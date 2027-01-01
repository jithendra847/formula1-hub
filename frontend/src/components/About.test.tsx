import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import '../test/renderPage'
import About from './About'

// Shows the text with an answer from Wikipedia like the real one.
function renderAbout(page: object) {
  const fakeFetch = vi.fn(async (_address: string) =>
    Response.json({ query: { pages: [page] } }),
  )
  vi.stubGlobal('fetch', fakeFetch)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <About address="https://en.wikipedia.org/wiki/Sergio_P%C3%A9rez" />
    </QueryClientProvider>,
  )
  return fakeFetch
}

test('shows the start of the article with its source', async () => {
  const fakeFetch = renderAbout({ extract: 'Pérez ( ; born 1990) races.\n\nBorn in Mexico ( ).\nThird.' })

  expect(await screen.findByText('Pérez (born 1990) races.')).toBeTruthy()
  expect(screen.getByText('Born in Mexico.')).toBeTruthy()
  expect(screen.queryByText('Third.')).toBeNull()
  expect(screen.getByText('CC BY-SA 4.0')).toBeTruthy()

  const asked = new URL(fakeFetch.mock.calls[0][0])
  expect(asked.searchParams.get('titles')).toBe('Sergio_Pérez')
})

test('shows only the link when the article lists other articles', async () => {
  const fakeFetch = renderAbout({
    extract: 'Pérez may refer to:',
    pageprops: { disambiguation: '' },
  })

  await vi.waitFor(() => expect(fakeFetch).toHaveBeenCalled())
  expect(screen.getByText('Read more on Wikipedia')).toBeTruthy()
  expect(screen.queryByText('Pérez may refer to:')).toBeNull()
  expect(screen.queryByText('CC BY-SA 4.0')).toBeNull()
})
