// The shapes of the OpenF1 data that FastAPI passes on.

// A race weekend, or testing before the season.
export type Meeting = {
  meeting_key: number
  meeting_name: string
  circuit_short_name: string
  country_name: string
}

export type Session = {
  session_key: number
  session_name: string
  meeting_key: number
  date_start: string
  date_end: string
  is_cancelled: boolean
}

export type SessionDriver = {
  driver_number: number
  first_name: string
  last_name: string
  team_name: string
}

export type SessionResult = {
  driver_number: number
  position: number | null
  number_of_laps: number | null
  // Qualifying has a list with Q1, Q2 and Q3.
  duration: number | (number | null)[] | null
  gap_to_leader: number | string | (number | null)[] | null
  dnf: boolean
  dns: boolean
  dsq: boolean
}

export type RaceControlMessage = {
  date: string
  lap_number: number | null
  category: string
  flag: string | null
  message: string
}

// Times are in seconds. They are missing when a lap was not completed.
export type Lap = {
  driver_number: number
  lap_number: number
  lap_duration: number | null
  duration_sector_1: number | null
  duration_sector_2: number | null
  duration_sector_3: number | null
}

// The laps that a driver did on one set of tyres.
export type Stint = {
  driver_number: number
  stint_number: number
  lap_start: number
  lap_end: number
  compound: string | null
  tyre_age_at_start: number | null
}
