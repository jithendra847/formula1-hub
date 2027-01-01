import { expect, test } from 'vitest'
import type { Champions, Standing } from '../../types/f1'
import { seasonText } from './seasonText'

function standing(forename: string, surname: string, points: number, wins: number) {
  const driver = { driver_ref: surname.toLowerCase(), forename, surname }
  return { round: 16, points, wins, driver, constructor: { name: 'McLaren' } } as Standing
}

const lauda = standing('Niki', 'Lauda', 72, 5)
const prost = standing('Alain', 'Prost', 71.5, 7)
const champions = [1985, 1984, 1977, 1975].map((year) => ({
  year,
  driver: year === 1985 ? prost.driver : lauda.driver,
})) as Champions[]

test('tells how a finished season was won', () => {
  expect(seasonText(1984, [lauda, prost], [lauda], 16, champions)).toBe(
    'Niki Lauda won the championship of 1984 with 5 wins in 16 races. ' +
      'It was the third title for Lauda. ' +
      'Alain Prost won more races, 7 in total, but finished half a point behind. ' +
      'The title for teams went to McLaren.',
  )
})

test('names no champion while a season is still running', () => {
  expect(seasonText(1984, [lauda, prost], [lauda], 20, champions)).toBe(
    'After 16 of 20 races, Niki Lauda leads the championship, half a point ahead of Alain Prost.',
  )
})

test('has no text before the first race', () => {
  expect(seasonText(2027, [], [], 24, champions)).toBe('')
})
