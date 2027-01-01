import { Link } from 'react-router-dom'
import type { Championship } from '../../types/f1'
import { nameOf, useDetails } from './compareQueries'

type ChosenNameProps = {
  championship: Championship
  chosen: string
}

// Says who is already chosen, while the visitor looks for the second one.
function ChosenName({ championship, chosen }: ChosenNameProps) {
  const details = useDetails(championship, chosen)
  if (!details.data) return null

  return (
    <p className="page-header__text">
      Compare <strong>{nameOf(details.data)}</strong> with one of these names, or{' '}
      <Link to={`/compare?view=${championship}`}>start again</Link>.
    </p>
  )
}

export default ChosenName
