import { usePageTitle } from '../utils/usePageTitle'
import './Message.css'

// A whole page that says what went wrong, for example for an unknown address.
// The link is a normal one, so the website starts fresh after a mistake.
function ProblemPage({ title = 'This page could not be loaded' }) {
  usePageTitle(title)

  return (
    <div className="message">
      <h1 className="message__title">{title}</h1>
      <p className="message__text">
        <a href="/">Go to the homepage</a>
      </p>
    </div>
  )
}

export default ProblemPage
