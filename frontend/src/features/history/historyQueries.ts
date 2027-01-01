import { useData } from '../../services/api'
import type { Champions, Championship, Records, SeasonTrend } from '../../types/f1'

export function useChampions() {
  return useData<Champions[]>('/history/champions')
}

export function useRecords(championship: Championship) {
  return useData<Records>(`/history/records/${championship}`)
}

export function useTrends() {
  return useData<SeasonTrend[]>('/history/trends')
}
