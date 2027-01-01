import { expect, test } from 'vitest'
import { layoutOfRace, newestLayout } from './findLayout'
import layouts from './layouts.json'
import { openf1Circuits } from './openf1Circuits'

test('finds the layout of a race', () => {
  // In 1955 the cars also drove over the banked oval of Monza.
  expect(layoutOfRace('monza', 1955, 'Italian Grand Prix')).toBe('monza-2')
  expect(layoutOfRace('monza', 2026, 'Italian Grand Prix')).toBe('monza-7')
  expect(layoutOfRace('unknown', 2026, 'Unknown Grand Prix')).toBeUndefined()
})

test('knows both layouts of Bahrain in 2020', () => {
  expect(layoutOfRace('bahrain', 2020, 'Bahrain Grand Prix')).toBe('bahrain-1')
  expect(layoutOfRace('bahrain', 2020, 'Sakhir Grand Prix')).toBe('bahrain-3')
  expect(newestLayout('bahrain')?.id).toBe('bahrain-1')
})

test('every layout has a map, and every planned circuit has a layout', () => {
  const files = Object.keys(import.meta.glob('../../../public/circuit-maps/*.json'))
  const ids = files.map((file) => file.split('/').at(-1)!.replace('.json', '')).sort()

  expect(ids).toEqual(Object.values(layouts).flat().map((layout) => layout.id).sort())
  for (const circuitRef of Object.values(openf1Circuits)) {
    expect(newestLayout(circuitRef!), circuitRef).toBeDefined()
  }
})
