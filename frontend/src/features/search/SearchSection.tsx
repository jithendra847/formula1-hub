import { Link } from 'react-router-dom'
import NameList, { type NameListItem } from '../../components/NameList'
import './SearchSection.css'

const ITEMS_SHOWN = 12

type SearchSectionProps = {
  title: string
  count: number
  items: NameListItem[]
  search: string
  // The page that shows all of them, for example "/drivers".
  listAddress: string
}

// The first results of one kind, with a link to the rest.
function SearchSection({ title, count, items, search, listAddress }: SearchSectionProps) {
  if (count === 0) return null

  return (
    <>
      <NameList title={title} count={count} items={items.slice(0, ITEMS_SHOWN)} />
      {count > ITEMS_SHOWN && (
        <Link
          to={`${listAddress}?${new URLSearchParams({ search })}`}
          className="search-section__more"
        >
          See all {count} {title.toLowerCase()}
        </Link>
      )}
    </>
  )
}

export default SearchSection
