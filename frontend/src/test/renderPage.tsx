import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, configure, render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, vi } from 'vitest'
import { routes } from '../app/router'

afterEach(cleanup)

// Wait up to four seconds for a page, because a busy computer needs more than one.
configure({ asyncUtilTimeout: 4000 })

// Opens a page of the website with a fake API. `answers` holds the data for each
// API path. Any other path answers with 404, as the real API does.
// A Response is sent as it is, for example to play a server that is busy.
// Lists with several pages are written as { data, pagination }.
// Circuit maps are files of the website, so they have no "data" around them.
export function renderPage(address: string, answers: Record<string, unknown>) {
  vi.stubGlobal('fetch', async (url: string) => {
    const data = answers[url.replace('/api/v1', '')]
    if (data === undefined) return new Response('', { status: 404 })
    if (data instanceof Response) return data
    const isListPage = typeof data === 'object' && data !== null && 'pagination' in data
    const isWhole = isListPage || url.startsWith('/circuit-maps/')
    return Response.json(isWhole ? data : { data })
  })
  vi.stubGlobal('scrollTo', () => {}) // the test browser has no scrolling

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [address] })} />
    </QueryClientProvider>,
  )
}
