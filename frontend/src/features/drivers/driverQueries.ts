import { useData, usePage } from '../../services/api'
import type { Career, DriverDetails } from '../../types/f1'

export function useDrivers(options: string) {
  return usePage<DriverDetails>('/drivers', options)
}

export function useDriver(driverRef: string) {
  return useData<DriverDetails>(`/drivers/${driverRef}`)
}

export function useDriverCareer(driverRef: string) {
  return useData<Career>(`/drivers/${driverRef}/career`)
}
