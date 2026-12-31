import { useData } from '../../services/api'
import type { Championship, Race, RaceResult, Season, Standing } from '../../types/f1'

export function useSeasons() {
  return useData<Season[]>('/seasons?page_size=100')
}

export function useSeasonRaces(year: number) {
  return useData<Race[]>(`/seasons/${year}/races?page_size=100`)
}

export function useSeasonWinners(year: number) {
  return useData<RaceResult[]>(`/results?year=${year}&position=1&page_size=100`)
}

export function useStandings(year: number, championship: Championship) {
  return useData<Standing[]>(`/standings/${year}/${championship}`)
}
