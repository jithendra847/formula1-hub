import type { ReactNode } from 'react'
import { usePageTitle } from '../utils/usePageTitle'
import './Message.css'

type ProblemPageProps = {
  title: string
  // For example a button to try again.
  children?: ReactNode
}

// A whole page that says what went wrong, for example for an unknown address.
// The link is a normal one, so the website starts fresh after a mistake.
function ProblemPage({ title, children }: ProblemPageProps) {
  usePageTitle(title)

  return (
    <div className="message">
      <h1 className="message__title">{title}</h1>
      {children}
      <p className="message__text">
        <a href="/">Go to the homepage</a>
      </p>
    </div>
  )
}

export default ProblemPage
