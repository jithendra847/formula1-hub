import { expect, test } from 'vitest'
import type { Career } from '../../types/f1'
import { careerStory } from './careerStory'

test('names the best season, and with the same place the one with most wins', () => {
  const career = {
    races: 403,
    championship_years: [2020, 2008],
    seasons: [
      { year: 2021, position: 2, wins: 8 },
      { year: 2020, position: 1, wins: 11 },
      { year: 2008, position: 1, wins: 5 },
    ],
  } as unknown as Career

  expect(careerStory('Lewis Hamilton', career)).toBe(
    'Lewis Hamilton took part in 403 races. The best season was 2020: world champion with 11 wins.',
  )
})

test('needs no place in the championship', () => {
  const career = {
    races: 1,
    championship_years: [],
    seasons: [{ year: 1950, position: null, wins: 0 }],
  } as unknown as Career

  expect(careerStory('A Driver', career)).toBe('A Driver took part in one race.')
})
