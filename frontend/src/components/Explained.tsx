import type { ReactNode } from 'react'
import './Explained.css'

// A short explanation for visitors who are new to Formula 1.
function Explained({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="explained">
      <h3>{title}</h3>
      <p>{children}</p>
    </aside>
  )
}

export default Explained
