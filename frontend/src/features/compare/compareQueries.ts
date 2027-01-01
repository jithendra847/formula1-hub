import { useData, usePage } from '../../services/api'
import type {
  Career,
  Championship,
  ConstructorDetails,
  DriverDetails,
} from '../../types/f1'
import { fullName } from '../../utils/format'

type Details = DriverDetails | ConstructorDetails

// Drivers have a first and a last name, teams have one name.
export function nameOf(details: Details) {
  return 'name' in details ? details.name : fullName(details)
}

export function refOf(details: Details) {
  return 'name' in details ? details.constructor_ref : details.driver_ref
}

// "drivers" and "constructors" are also the addresses in the API.
export function useNames(championship: Championship, options: string) {
  return usePage<Details>(`/${championship}`, options)
}

export function useDetails(championship: Championship, ref: string) {
  return useData<Details>(`/${championship}/${ref}`)
}

export function useCareer(championship: Championship, ref: string) {
  return useData<Career>(`/${championship}/${ref}/career`)
}
