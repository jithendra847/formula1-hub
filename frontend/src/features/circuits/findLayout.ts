import layouts from './layouts.json'

type Layout = { id: string; years: number[] }

const allLayouts: Record<string, Layout[] | undefined> = layouts

// The layout that a race was held on. Many circuits were changed over the years.
export function layoutOfRace(circuitRef: string, year: number, raceName: string) {
  // In 2020 Bahrain had two races, and the second one used the outer track.
  if (raceName === 'Sakhir Grand Prix') return 'bahrain-3'

  return allLayouts[circuitRef]?.find((layout) => layout.years.includes(year))?.id
}

// The layout that a circuit had last, with the first year of it.
export function newestLayout(circuitRef: string) {
  let newest: Layout | undefined
  for (const layout of allLayouts[circuitRef] ?? []) {
    if (!newest || layout.years.at(-1)! > newest.years.at(-1)!) newest = layout
  }
  return newest
}
