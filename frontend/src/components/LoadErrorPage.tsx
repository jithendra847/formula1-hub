import { NotFoundError } from '../services/api'
import ProblemPage from './ProblemPage'
import TryAgain from './TryAgain'

// In place of a whole page whose data did not arrive.
function LoadErrorPage({ error }: { error: Error | null }) {
  if (error instanceof NotFoundError) {
    return <ProblemPage title="This page does not exist" />
  }
  return (
    <ProblemPage title="This page could not be loaded">
      <p className="message__text">The server may be busy. Please wait a moment.</p>
      <TryAgain />
    </ProblemPage>
  )
}

export default LoadErrorPage
