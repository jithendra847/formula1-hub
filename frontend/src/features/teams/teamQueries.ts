import { useData, usePage } from '../../services/api'
import type { Career, ConstructorDetails, RaceResult } from '../../types/f1'

export function useTeams(options: string) {
  return usePage<ConstructorDetails>('/constructors', options)
}

export function useTeam(teamRef: string) {
  return useData<ConstructorDetails>(`/constructors/${teamRef}`)
}

export function useTeamCareer(teamRef: string) {
  return useData<Career>(`/constructors/${teamRef}/career`)
}

// Two cars and at most 25 races fit on one page of 100 results.
export function useTeamResults(teamRef: string, year: number) {
  return useData<RaceResult[]>(
    `/results?constructor=${teamRef}&year=${year}&page_size=100`,
  )
}
