// The shapes of the data that FastAPI returns.

export type Season = {
  id: number
  year: number
}

export type Driver = {
  driver_ref: string
  forename: string
  surname: string
}

export type Constructor = {
  constructor_ref: string
  name: string
}

export type Circuit = {
  circuit_ref: string
  name: string
  location: string | null
  country: string | null
}

export type Race = {
  id: number
  year: number
  round: number
  name: string
  race_date: string
  circuit: Circuit
}

export type RaceResult = {
  id: number
  race_id: number
  race: Pick<Race, 'id' | 'year' | 'round' | 'name' | 'race_date'>
  driver: Driver
  constructor: Constructor
  finishing_position: number | null
  position_text: string | null
  grid_position: number | null
  laps_completed: number
  points: number
  status: string | null
  race_time: string | null
  fastest_lap_rank: number | null
  fastest_lap_time: string | null
}

// Used for both championships. Only the drivers' one has a driver.
export type Standing = {
  round: number
  position: number | null
  position_text: string
  points: number
  wins: number
  driver?: Driver
  constructor: Constructor
}
