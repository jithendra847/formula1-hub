import { Search } from 'lucide-react'
import type { SubmitEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useChangeAddress } from '../utils/useChangeAddress'
import { usePageTitle } from '../utils/usePageTitle'
import './SearchHeader.css'

type SearchHeaderProps = {
  title: string
  hint?: string
}

// The title and search box of a list page. The search becomes part of the
// address, for example /drivers?search=senna, so the back button works.
function SearchHeader({ title, hint = 'Search by name' }: SearchHeaderProps) {
  usePageTitle(title)
  const [searchParams] = useSearchParams()
  const changeAddress = useChangeAddress()
  const search = searchParams.get('search') ?? ''

  function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    changeAddress({ search: String(form.get('search')).trim() })
  }

  return (
    <header className="search-header">
      <h1 className="search-header__title">{title}</h1>

      <form className="search-header__form" role="search" onSubmit={handleSearch}>
        <input
          key={search}
          type="search"
          name="search"
          className="search-header__input"
          placeholder={hint}
          aria-label={hint}
          defaultValue={search}
          maxLength={100}
        />
        <button type="submit" className="search-header__button">
          <Search size={16} aria-hidden="true" />
          Search
        </button>
      </form>
    </header>
  )
}

export default SearchHeader
