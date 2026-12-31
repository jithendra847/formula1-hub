import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, vi } from 'vitest'
import Navigation from '../components/layout/Navigation'
import HomePage from '../features/home/HomePage'
import RacePage from '../features/races/RacePage'
import SeasonPage from '../features/seasons/SeasonPage'

afterEach(cleanup)

// Opens a page with a fake API. `answers` holds the data for each API path.
// Any other path answers with 404, as the real API does.
export function renderPage(address: string, answers: Record<string, unknown>) {
  vi.stubGlobal('fetch', async (url: string) => {
    const data = answers[url.replace('/api/v1', '')]
    if (data === undefined) return new Response('', { status: 404 })
    return Response.json({ data })
  })

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[address]}>
        <Routes>
          <Route path="/" element={<><Navigation /><HomePage /></>} />
          <Route path="/seasons/:year?" element={<SeasonPage />} />
          <Route path="/races/:raceId" element={<RacePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}
