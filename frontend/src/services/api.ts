import { QueryClient } from '@tanstack/react-query'

// During development, Vite forwards /api to FastAPI. See vite.config.ts.
const API_URL = '/api/v1'

// Every FastAPI response has the useful part under "data".
export async function getData<T>(path: string): Promise<T> {
  const response = await fetch(API_URL + path)
  if (!response.ok) {
    throw new Error(`${path} failed with status ${response.status}`)
  }
  const body = await response.json()
  return body.data
}

// TanStack Query keeps answers for five minutes, so going back is instant.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, retry: 1 },
  },
})
