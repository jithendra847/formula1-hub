import { useData } from '../../services/api'
import type {
  Meeting,
  RaceControlMessage,
  Session,
  SessionDriver,
  SessionResult,
} from '../../types/openf1'

// OpenF1 has nothing older.
export const FIRST_SESSION_YEAR = 2023

export function useMeetings(year: number) {
  return useData<Meeting[]>(`/openf1/years/${year}/meetings`)
}

export function useSessions(year: number) {
  return useData<Session[]>(`/openf1/years/${year}/sessions`)
}

// One session with its race weekend.
export function useSession(year: string, sessionKey: string) {
  const meetings = useMeetings(Number(year))
  const sessions = useSessions(Number(year))

  const session = sessions.data?.find((x) => String(x.session_key) === sessionKey)
  const meeting = meetings.data?.find((x) => x.meeting_key === session?.meeting_key)

  return {
    isPending: meetings.isPending || sessions.isPending,
    isError: meetings.isError || sessions.isError,
    session,
    meeting,
  }
}

export function useSessionResults(sessionKey: string) {
  return useData<SessionResult[]>(`/openf1/sessions/${sessionKey}/results`)
}

export function useSessionDrivers(sessionKey: string) {
  return useData<SessionDriver[]>(`/openf1/sessions/${sessionKey}/drivers`)
}

export function useRaceControlMessages(sessionKey: string) {
  return useData<RaceControlMessage[]>(`/openf1/sessions/${sessionKey}/race-control`)
}
