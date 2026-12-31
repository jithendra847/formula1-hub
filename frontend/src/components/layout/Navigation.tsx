import { NavLink } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Flag,
  Gauge,
  History,
  Home,
  Map,
  Trophy,
  Users,
} from 'lucide-react'
import { useLatestYear } from '../../features/races/raceQueries'
import MenuSearch from './MenuSearch'
import './Navigation.css'

// Central navigation configuration keeps all platform destinations consistent.
const primaryNavigationLinks = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'History', path: '/history', icon: History },
  { label: 'Seasons', path: '/seasons', icon: Trophy },
  { label: 'Drivers', path: '/drivers', icon: Users },
  { label: 'Teams', path: '/teams', icon: Flag },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Telemetry', path: '/telemetry', icon: Gauge },
  { label: 'Race Control', path: '/race-control', icon: Activity },
  { label: 'Circuits', path: '/circuits', icon: Map },
]

function Navigation() {
  const year = useLatestYear()

  return (
    <header className="primary-navigation">
      <div className="primary-navigation__container">
        <NavLink to="/" className="primary-navigation__brand">
          F1<span className="primary-navigation__brand-accent">.</span>HUB
        </NavLink>

        <nav
          className="primary-navigation__links"
          aria-label="Main navigation"
        >
          {primaryNavigationLinks.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className="primary-navigation__link"
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <MenuSearch />

        <div className="primary-navigation__season-indicator">
          {year && (
            <>
              <span className="primary-navigation__status-dot" />
              <span>{year} SEASON</span>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navigation
