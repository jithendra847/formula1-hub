import { keepPreviousData, QueryClient, useQuery } from '@tanstack/react-query'
import type { ListPage } from '../types/f1'

// During development, Vite forwards /api to FastAPI. See vite.config.ts.
const API_URL = '/api/v1'

async function getJson(path: string) {
  const response = await fetch(API_URL + path)
  if (!response.ok) {
    throw new Error(`${path} failed with status ${response.status}`)
  }
  return response.json()
}

// Every FastAPI response has the useful part under "data".
async function getData<T>(path: string): Promise<T> {
  const body = await getJson(path)
  return body.data
}

// Loads data for a component. TanStack Query remembers each answer under its
// address, so two components that need the same data send one request.
export function useData<T>(path: string) {
  return useQuery({ queryKey: [path], queryFn: () => getData<T>(path) })
}

// Loads one page of a long list, with the number of pages.
// The options are written as in an address, for example "search=hill&page=2".
export function usePage<T>(path: string, options: string) {
  const params = new URLSearchParams(options)
  params.set('page_size', '24')
  const address = `${path}?${params}`

  return useQuery({
    queryKey: [address],
    queryFn: (): Promise<ListPage<T>> => getJson(address),
    // Keep showing the old list until the new one has arrived.
    placeholderData: keepPreviousData,
  })
}

// TanStack Query keeps answers for five minutes, so going back is instant.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, retry: 1 },
  },
})
