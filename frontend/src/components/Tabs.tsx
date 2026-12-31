import { Link } from 'react-router-dom'
import './Tabs.css'

export type Tab = { view: string; label: string }

type TabsProps = {
  label: string
  tabs: Tab[]
  openView: string
}

// The open tab is part of the address, for example ?view=drivers, so the back
// button returns to it.
function Tabs({ label, tabs, openView }: TabsProps) {
  return (
    <nav className="tabs" aria-label={label}>
      {tabs.map((tab) => (
        <Link
          key={tab.view}
          to={`?view=${tab.view}`}
          className="tabs__link"
          aria-current={tab.view === openView ? 'page' : undefined}
          preventScrollReset
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}

export default Tabs
