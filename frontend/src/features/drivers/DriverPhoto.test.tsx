import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import '../../test/renderPage'
import DriverPhoto from './DriverPhoto'

// Wikipedia answers twice: with the name of the photo, then with its details.
function renderPhoto(width: number, height: number) {
  const photo = {
    thumburl: 'https://thumb.wikimedia.org/senna.jpg',
    thumbwidth: width,
    thumbheight: height,
    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Senna.jpg',
    extmetadata: {
      Artist: { value: '<a href="https://example.com">Ana Silva</a>' },
      LicenseShortName: { value: 'CC BY 4.0' },
    },
  }
  vi.stubGlobal('fetch', async (address: string) => {
    const isFile = new URL(address).searchParams.get('titles') === 'File:Senna.jpg'
    const page = isFile ? { imageinfo: [photo] } : { pageimage: 'Senna.jpg' }
    return Response.json({ query: { pages: [page] } })
  })

  return render(
    <QueryClientProvider client={new QueryClient()}>
      <DriverPhoto
        name="Ayrton Senna"
        address="https://en.wikipedia.org/wiki/Ayrton_Senna"
      />
    </QueryClientProvider>,
  )
}

test('shows the photo with its photographer and licence', async () => {
  renderPhoto(500, 667)

  const image = await screen.findByRole('img', { name: 'Ayrton Senna' })
  expect(image.getAttribute('src')).toBe('https://thumb.wikimedia.org/senna.jpg')
  expect(image.closest('figure')?.textContent).toBe('Photo: Ana Silva, CC BY 4.0')
  expect(screen.getByRole('link', { name: 'Ana Silva' }).getAttribute('href')).toBe(
    'https://commons.wikimedia.org/wiki/File:Senna.jpg',
  )
})

test('leaves out a wide picture, which often shows a car', async () => {
  const { container } = renderPhoto(500, 300)

  await vi.waitFor(() => expect(container.innerHTML).toBe(''))
})
