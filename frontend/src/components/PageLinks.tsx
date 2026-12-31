import { Link, useSearchParams } from 'react-router-dom'
import './PageLinks.css'

// "Previous" and "Next" below a list with several pages.
function PageLinks({ totalPages }: { totalPages: number }) {
  const [searchParams] = useSearchParams()
  const page = Number(searchParams.get('page') ?? 1)

  if (totalPages <= 1) return null

  // Keeps the search, filter and order.
  function pageAddress(pageNumber: number) {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(pageNumber))
    return `?${params}`
  }

  return (
    <nav className="page-links" aria-label="Pages">
      {page > 1 && <Link to={pageAddress(page - 1)}>Previous</Link>}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages && <Link to={pageAddress(page + 1)}>Next</Link>}
    </nav>
  )
}

export default PageLinks
