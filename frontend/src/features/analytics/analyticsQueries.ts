import { useData } from '../../services/api'
import type { SeasonAnalytics } from '../../types/f1'

export function useSeasonAnalytics(year: number, championship: string) {
  return useData<SeasonAnalytics>(`/analytics/${year}/${championship}`)
}
