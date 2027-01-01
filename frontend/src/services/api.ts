import { keepPreviousData, QueryClient, useQuery } from '@tanstack/react-query'
import type { CircuitMapData, ListPage } from '../types/f1'

// During development, Vite forwards /api to FastAPI. See vite.config.ts.
const API_URL = '/api/v1'

export async function getJson(address: string) {
  const response = await fetch(address)
  if (!response.ok) {
    throw new Error(`${address} failed with status ${response.status}`)
  }
  return response.json()
}

// Every FastAPI response has the useful part under "data".
async function getData<T>(path: string): Promise<T> {
  const body = await getJson(API_URL + path)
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
    queryFn: (): Promise<ListPage<T>> => getJson(API_URL + address),
    // Keep showing the old list until the new one has arrived.
    placeholderData: keepPreviousData,
  })
}

// Loads the drawing of a circuit. It is a file of this website, not of the API.
export function useCircuitMap(layoutId?: string) {
  const address = `/circuit-maps/${layoutId}.json`

  return useQuery({
    queryKey: [address],
    queryFn: (): Promise<CircuitMapData> => getJson(address),
    enabled: layoutId !== undefined,
  })
}

// TanStack Query keeps answers for five minutes, so going back is instant.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, retry: 1 },
  },
})
