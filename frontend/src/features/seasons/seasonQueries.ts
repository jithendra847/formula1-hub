import { useQuery } from '@tanstack/react-query'
import { getData } from '../../services/api'
import type { Race, RaceResult, Season, Standing } from '../../types/f1'

export function useSeasons() {
  return useQuery({
    queryKey: ['seasons'],
    queryFn: () => getData<Season[]>('/seasons?page_size=100'),
  })
}

export function useSeasonRaces(year: number) {
  return useQuery({
    queryKey: ['season-races', year],
    queryFn: () => getData<Race[]>(`/seasons/${year}/races?page_size=100`),
  })
}

export function useSeasonWinners(year: number) {
  return useQuery({
    queryKey: ['season-winners', year],
    queryFn: () =>
      getData<RaceResult[]>(`/results?year=${year}&position=1&page_size=100`),
  })
}

export function useStandings(year: number, championship: 'drivers' | 'constructors') {
  return useQuery({
    queryKey: ['standings', year, championship],
    queryFn: () => getData<Standing[]>(`/standings/${year}/${championship}`),
  })
}
