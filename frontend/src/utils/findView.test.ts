import { expect, test } from 'vitest'
import { findView } from './findView'

const tabs = [
  { view: 'story', label: 'The story' },
  { view: 'trends', label: 'Trends' },
]

test('opens the tab of the address, or the first one', () => {
  expect(findView(tabs, 'trends')).toBe('trends')
  expect(findView(tabs, null)).toBe('story')
  expect(findView(tabs, 'something')).toBe('story')
})
