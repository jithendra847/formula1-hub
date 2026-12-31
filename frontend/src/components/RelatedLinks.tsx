import type { ReactNode } from 'react'
import './RelatedLinks.css'

// Links in a page header to other pages about the same race or season.
function RelatedLinks({ children }: { children: ReactNode }) {
  return (
    <nav className="related-links" aria-label="Related pages">
      {children}
    </nav>
  )
}

export default RelatedLinks
