import { QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import { RouterProvider } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import { queryClient } from '../services/api'
import { router } from './router'

// A homepage with a mistake in its code.
vi.mock('../features/home/HomePage', () => ({
  default: () => {
    throw new Error('broken page')
  },
}))

test('broken pages and unknown addresses show a message', async () => {
  vi.stubGlobal('fetch', async () => new Response('', { status: 404 }))
  vi.stubGlobal('scrollTo', () => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  expect(await screen.findByRole('heading', { name: 'Something went wrong' })).toBeTruthy()

  await act(() => router.navigate('/no-such-page'))
  expect(await screen.findByRole('heading', { name: 'This page does not exist' })).toBeTruthy()
  expect(document.title).toBe('This page does not exist | F1 Hub')
  // The first link jumps over the menu, which is still there.
  const skipLink = screen.getByRole('link', { name: 'Skip to content' })
  expect(skipLink.getAttribute('href')).toBe(`#${screen.getByRole('main').id}`)
  expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeTruthy()
})
