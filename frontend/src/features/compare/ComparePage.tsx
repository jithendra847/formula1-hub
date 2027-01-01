import { useSearchParams } from 'react-router-dom'
import Page from '../../components/Page'
import Choice from './Choice'
import Comparison from './Comparison'

// The address says who is compared, for example ?first=hamilton&second=senna.
// As long as one of them is missing, the page shows the names to choose from.
function ComparePage() {
  const [searchParams] = useSearchParams()
  const championship =
    searchParams.get('view') === 'constructors' ? 'constructors' : 'drivers'
  const first = searchParams.get('first')
  const second = searchParams.get('second')

  return (
    <Page>
      {first && second ? (
        <Comparison championship={championship} first={first} second={second} />
      ) : (
        <Choice championship={championship} first={first} />
      )}
    </Page>
  )
}

export default ComparePage
