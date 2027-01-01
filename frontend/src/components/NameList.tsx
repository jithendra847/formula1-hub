import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Message } from './Message'
import './NameList.css'

export type NameListItem = {
  address: string
  name: string
  detail: string | null
  picture?: ReactNode
}

type NameListProps = {
  title: string
  count: number
  items: NameListItem[]
}

// Names in columns. Each one opens a page, for example of a driver.
function NameList({ title, count, items }: NameListProps) {
  return (
    <section className="name-list">
      <h2>
        {title}
        <span className="name-list__count">{count}</span>
      </h2>

      {items.length === 0 && (
        <Message title="Nothing found.">
          Try another word or filter, or <Link to="?">see the full list</Link>.
        </Message>
      )}

      <ul className="name-list__items">
        {items.map((item) => (
          <li key={item.address}>
            <Link to={item.address} className="name-list__link">
              {item.picture}
              <span>
                <span className="name-list__name">{item.name}</span>
                <span className="name-list__detail">{item.detail}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default NameList
