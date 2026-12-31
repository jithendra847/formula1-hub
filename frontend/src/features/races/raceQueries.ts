import { useQuery } from '@tanstack/react-query'
import { getData } from '../../services/api'
import type { Race, RaceResult } from '../../types/f1'

export function useRace(raceId: string) {
  return useQuery({
    queryKey: ['race', raceId],
    queryFn: () => getData<Race>(`/races/${raceId}`),
  })
}

export function useRaceResults(raceId: string) {
  return useQuery({
    queryKey: ['race-results', raceId],
    queryFn: () => getData<RaceResult[]>(`/races/${raceId}/results`),
  })
}

// The API lists the newest race first, so three results are its podium.
export function useLatestPodium() {
  return useQuery({
    queryKey: ['latest-podium'],
    queryFn: () => getData<RaceResult[]>('/results?page_size=3'),
  })
}
