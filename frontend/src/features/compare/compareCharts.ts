import { yearChart } from '../../components/yearChart'
import type { Career, CareerSeason } from '../../types/f1'

export type NamedCareer = { name: string; career: Career }

// All years from the first season of the two until the last one.
function allYears(one: NamedCareer, two: NamedCareer) {
  const seasons = [...one.career.seasons, ...two.career.seasons]
  if (seasons.length === 0) return []

  const years = seasons.map((season) => season.year)
  const first = Math.min(...years)
  const last = Math.max(...years)
  return Array.from({ length: last - first + 1 }, (_, index) => first + index)
}

// The line of one career, for example with the wins of each season.
function line(
  { name, career }: NamedCareer,
  years: number[],
  value: 'position' | 'wins',
) {
  const seasons = new Map<number, CareerSeason>()
  for (const season of career.seasons) seasons.set(season.year, season)
  return { name, data: years.map((year) => seasons.get(year)?.[value] ?? null) }
}

export function placesChart(one: NamedCareer, two: NamedCareer) {
  const years = allYears(one, two)
  const lines = [line(one, years, 'position'), line(two, years, 'position')]
  // First place is at the top.
  return yearChart(years, lines, { inverse: true, min: 1 })
}

export function winsChart(one: NamedCareer, two: NamedCareer) {
  const years = allYears(one, two)
  return yearChart(years, [line(one, years, 'wins'), line(two, years, 'wins')])
}
