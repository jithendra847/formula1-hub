import type { ReactNode } from 'react'
import { usePageTitle } from '../utils/usePageTitle'
import FactList, { type Fact } from './FactList'
import './PageHeader.css'

type PageHeaderProps = {
  label: string
  title: string
  facts: Fact[]
  children?: ReactNode
}

// The top of a detail page: a large title on the left, key facts on the right.
function PageHeader({ label, title, facts, children }: PageHeaderProps) {
  usePageTitle(`${title} (${label})`)

  return (
    <header className="page-header">
      <div>
        <p className="page-header__label">{label}</p>
        <h1 className="page-header__title">{title}</h1>
        {children}
      </div>

      <FactList facts={facts} />
    </header>
  )
}

export default PageHeader
