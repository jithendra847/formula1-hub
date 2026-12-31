// The shapes of the data that FastAPI returns.

export type Championship = 'drivers' | 'constructors'

export type Season = {
  id: number
  year: number
}

export type Driver = {
  driver_ref: string
  forename: string
  surname: string
}

export type DriverDetails = Driver & {
  nationality: string | null
  date_of_birth: string | null
}

export type Constructor = {
  constructor_ref: string
  name: string
}

export type ConstructorDetails = Constructor & {
  nationality: string | null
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

// Also used for sprints.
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

export type QualifyingResult = {
  id: number
  driver: Driver
  constructor: Constructor
  position: number | null
  q1_time: string | null
  q2_time: string | null
  q3_time: string | null
}

export type PitStop = {
  id: number
  driver: Driver
  lap: number
  duration_seconds: number | null
}

// One planned session of a race weekend, such as qualifying.
export type ScheduledSession = {
  id: number
  event_name: string
  circuit: string
  country: string
  name: string
  starts_at: string
  imported_at: string
}

// The choices for the filters above each list.
export type Filters = {
  driver_nationalities: string[]
  constructor_nationalities: string[]
  circuit_countries: string[]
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

// The season of one driver or constructor in numbers.
export type SeasonEntry = {
  position: number | null
  official_points: number
  wins: number
  driver: Driver | null
  constructor: Constructor
  // The total after each race.
  points_by_round: number[]
  podiums: number
  average_start: number | null
  average_finish: number | null
}

export type SeasonAnalytics = {
  races: string[]
  // In championship order.
  entries: SeasonEntry[]
}

// The champions of one season.
export type Champions = {
  year: number
  driver: Driver
  driver_team: Constructor | null
  constructor: Constructor | null
}

// How often one driver or team did something, such as winning.
export type RecordEntry = {
  driver: Driver | null
  constructor: Constructor | null
  count: number
}

export type Records = {
  titles: RecordEntry[]
  wins: RecordEntry[]
  podiums: RecordEntry[]
  races: RecordEntry[]
}

export type CareerSeason = {
  year: number
  position_text: string
  points: number
  wins: number
  constructor: Constructor | null
}

// The totals and seasons of one driver or constructor.
export type Career = {
  races: number
  wins: number
  podiums: number
  championship_years: number[]
  seasons: CareerSeason[]
}

export type ListPage<T> = {
  data: T[]
  pagination: { total_items: number; total_pages: number }
}
