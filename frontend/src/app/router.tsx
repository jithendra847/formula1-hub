import { createBrowserRouter } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import HomePage from '../features/home/HomePage'
import PlaceholderPage from '../pages/PlaceholderPage'

// Every platform section shares the same application layout.
export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/history', element: <PlaceholderPage /> },
      { path: '/seasons', element: <PlaceholderPage /> },
      { path: '/drivers', element: <PlaceholderPage /> },
      { path: '/teams', element: <PlaceholderPage /> },
      { path: '/analytics', element: <PlaceholderPage /> },
      { path: '/telemetry', element: <PlaceholderPage /> },
      { path: '/race-control', element: <PlaceholderPage /> },
      { path: '/circuits', element: <PlaceholderPage /> },
    ],
  },
])
