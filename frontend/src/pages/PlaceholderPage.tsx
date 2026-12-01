import { useLocation } from 'react-router-dom'

function PlaceholderPage() {
  const location = useLocation()

  const pageName = location.pathname
    .split('/')
    .filter(Boolean)
    .map((part) =>
      part.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase()),
    )
    .join(' / ')

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.25em] text-[#FF6B5B]">
          F1 Hub
        </p>
        <h1 className="mt-4 text-4xl text-[#F4EDE0]">
          {pageName || 'Home'}
        </h1>
        <p className="mt-3 text-[#F4EDE0]/60">
          Something exciting is coming to the grid.
        </p>
      </div>
    </main>
  )
}

export default PlaceholderPage