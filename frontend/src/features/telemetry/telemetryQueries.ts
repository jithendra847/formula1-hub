import { useData } from '../../services/api'
import type { Lap, Stint } from '../../types/openf1'

// All laps of all drivers, so choosing another driver needs no new request.
export function useLaps(sessionKey: string) {
  return useData<Lap[]>(`/telemetry/${sessionKey}/laps`)
}

export function useStints(sessionKey: string) {
  return useData<Stint[]>(`/telemetry/${sessionKey}/stints`)
}
