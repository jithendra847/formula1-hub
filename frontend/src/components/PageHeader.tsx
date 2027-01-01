import type { ReactNode } from 'react'
import { usePageTitle } from '../utils/usePageTitle'
import FactList, { type Fact } from './FactList'
import './PageHeader.css'

type PageHeaderProps = {
  label: string
  title: string
  facts: Fact[]
  // Shown next to the title.
  photo?: ReactNode
  // Shown below the facts.
  picture?: ReactNode
  children?: ReactNode
}

// The top of a detail page: a large title on the left, key facts on the right.
function PageHeader({ label, title, facts, photo, picture, children }: PageHeaderProps) {
  usePageTitle(`${title} (${label})`)

  return (
    <header className="page-header">
      <div>
        {photo}
        <p className="page-header__label">{label}</p>
        <h1>{title}</h1>
        {children}
      </div>

      <div>
        <FactList facts={facts} />
        {picture && <div className="page-header__picture">{picture}</div>}
      </div>
    </header>
  )
}

export default PageHeader
