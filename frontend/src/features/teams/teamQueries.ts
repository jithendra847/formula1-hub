import { useData, usePage } from '../../services/api'
import type { Career, ConstructorDetails } from '../../types/f1'

export function useTeams(options: string) {
  return usePage<ConstructorDetails>('/constructors', options)
}

export function useTeam(teamRef: string) {
  return useData<ConstructorDetails>(`/constructors/${teamRef}`)
}

export function useTeamCareer(teamRef: string) {
  return useData<Career>(`/constructors/${teamRef}/career`)
}
