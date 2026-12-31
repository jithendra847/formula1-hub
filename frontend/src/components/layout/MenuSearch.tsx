import { Search } from 'lucide-react'
import type { SubmitEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import './MenuSearch.css'

// The search box in the menu. Enter opens /search?q=...
function MenuSearch() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const search = searchParams.get('q') ?? ''

  function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = String(form.get('q')).trim()
    if (text) navigate(`/search?${new URLSearchParams({ q: text })}`)
  }

  return (
    <form className="menu-search" role="search" onSubmit={handleSearch}>
      <Search size={15} className="menu-search__icon" aria-hidden="true" />
      <input
        key={search}
        type="search"
        name="q"
        className="menu-search__input"
        placeholder="Search F1 Hub"
        aria-label="Search drivers, teams, circuits and seasons"
        defaultValue={search}
        maxLength={100}
      />
    </form>
  )
}

export default MenuSearch
