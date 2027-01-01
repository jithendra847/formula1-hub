import { useQueryClient } from '@tanstack/react-query'
import './Button.css'

// Asks again for everything on this page that did not arrive.
function TryAgain() {
  const queryClient = useQueryClient()

  function loadAgain() {
    queryClient.resetQueries({ predicate: (query) => query.state.status === 'error' })
  }

  return (
    <button type="button" className="button" onClick={loadAgain}>
      Try again
    </button>
  )
}

export default TryAgain
