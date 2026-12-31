import { useData } from '../../services/api'
import type {
  PitStop,
  QualifyingResult,
  Race,
  RaceResult,
  ScheduledSession,
} from '../../types/f1'

export function useRace(raceId: string) {
  return useData<Race>(`/races/${raceId}`)
}

export function useRaceResults(raceId: string) {
  return useData<RaceResult[]>(`/races/${raceId}/results`)
}

export function useQualifying(raceId: string) {
  return useData<QualifyingResult[]>(`/races/${raceId}/qualifying`)
}

export function useSprintResults(raceId: string) {
  return useData<RaceResult[]>(`/races/${raceId}/sprint`)
}

export function usePitStops(raceId: string) {
  return useData<PitStop[]>(`/races/${raceId}/pit-stops`)
}

// All sessions of the next race weekend. Empty when no race is planned.
export function useNextRace() {
  return useData<ScheduledSession[]>('/schedule/next-race')
}

// The API lists the newest race first, so three results are its podium.
export function useLatestPodium() {
  return useData<RaceResult[]>('/results?page_size=3')
}

// The season of the latest race. Unknown until the answer has arrived.
export function useLatestYear() {
  return useLatestPodium().data?.[0]?.race.year
}
