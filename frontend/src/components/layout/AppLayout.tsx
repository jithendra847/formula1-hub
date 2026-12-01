import { Outlet } from 'react-router-dom'
import Navigation from './Navigation'
import './AppLayout.css'

function AppLayout() {
  return (
    <div className="application-layout">
      <Navigation />

      <div className="application-layout__content">
        <Outlet />
      </div>
    </div>
  )
}

export default AppLayout
