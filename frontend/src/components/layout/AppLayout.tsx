import { Outlet, ScrollRestoration } from 'react-router-dom'
import Navigation from './Navigation'
import './AppLayout.css'

function AppLayout() {
  return (
    <div className="application-layout">
      <Navigation />

      <div className="application-layout__content">
        <Outlet />
      </div>

      {/* New pages open at the top. The back button returns to the old place. */}
      <ScrollRestoration />
    </div>
  )
}

export default AppLayout
