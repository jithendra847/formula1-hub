import { Link } from 'react-router-dom'
import { Message } from './Message'
import './NameList.css'

export type NameListItem = {
  address: string
  name: string
  detail: string | null
}

type NameListProps = {
  title: string
  count: number
  items: NameListItem[]
}

// Names in columns. Each one opens the page of that driver or team.
function NameList({ title, count, items }: NameListProps) {
  return (
    <section className="name-list">
      <h2 className="name-list__title">
        {title}
        <span className="name-list__count">{count}</span>
      </h2>

      {items.length === 0 && (
        <Message title="Nothing found.">
          Check the spelling, or <Link to="?">see the full list</Link>.
        </Message>
      )}

      <ul className="name-list__items">
        {items.map((item) => (
          <li key={item.address}>
            <Link to={item.address} className="name-list__link">
              <span className="name-list__name">{item.name}</span>
              <span className="name-list__detail">{item.detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default NameList
