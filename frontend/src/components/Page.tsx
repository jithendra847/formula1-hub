import type { ReactNode } from 'react'
import DataCredit from './DataCredit'
import './Page.css'

// Width and spacing of a data page.
function Page({ children }: { children: ReactNode }) {
  return (
    <main className="page">
      {children}

      <footer className="page__footer">
        <DataCredit />
      </footer>
    </main>
  )
}

export default Page
