import type { Filters } from '../types/f1'
import { useData } from './api'

// The nationalities and countries for the filters of all lists.
export function useFilters() {
  return useData<Filters>('/filters')
}
