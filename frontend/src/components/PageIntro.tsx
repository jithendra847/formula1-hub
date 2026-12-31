import type { ReactNode } from 'react'
import { usePageTitle } from '../utils/usePageTitle'
import './PageIntro.css'

type PageIntroProps = {
  title: string
  children: ReactNode
}

// The top of an overview page: a large title and one sentence.
function PageIntro({ title, children }: PageIntroProps) {
  usePageTitle(title)

  return (
    <header className="page-intro">
      <h1 className="page-intro__title">{title}</h1>
      <p className="page-intro__text">{children}</p>
    </header>
  )
}

export default PageIntro
