import { type Location, Outlet, ScrollRestoration } from 'react-router-dom'
import Navigation from './Navigation'
import './AppLayout.css'

// The first page of a browser tab always has the key "default". With the path added,
// it does not get the scroll position of another first page.
function scrollKey(location: Location) {
  return location.pathname + location.key
}

function AppLayout() {
  return (
    <div className="application-layout">
      {/* The first stop for the Tab key: jumps over the menu. */}
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <Navigation />

      <main id="content" className="application-layout__content">
        <Outlet />
      </main>

      {/* New pages open at the top. The back button returns to the old place. */}
      <ScrollRestoration getKey={scrollKey} />
    </div>
  )
}

export default AppLayout
