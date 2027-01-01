import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import '../components/Button.css'
import AppLayout from '../components/layout/AppLayout'
import { LoadingPage } from '../components/Loading'
import ProblemPage from '../components/ProblemPage'
import CircuitListPage from '../features/circuits/CircuitListPage'
import CircuitPage from '../features/circuits/CircuitPage'
import DriverListPage from '../features/drivers/DriverListPage'
import DriverProfilePage from '../features/drivers/DriverProfilePage'
import HistoryPage from '../features/history/HistoryPage'
import HomePage from '../features/home/HomePage'
import RaceControlPage from '../features/race-control/RaceControlPage'
import RacePage from '../features/races/RacePage'
import SearchPage from '../features/search/SearchPage'
import SeasonPage from '../features/seasons/SeasonPage'
import SessionListPage from '../features/sessions/SessionListPage'
import TeamListPage from '../features/teams/TeamListPage'
import TeamProfilePage from '../features/teams/TeamProfilePage'

// Every platform section shares the same application layout.
export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    // Shown when a page breaks because of a mistake in our code, or when its file is
    // gone because a newer version of the website is online. Reloading gets that one.
    errorElement: (
      <main>
        <ProblemPage title="Something went wrong">
          <button type="button" className="button" onClick={() => location.reload()}>
            Reload the page
          </button>
        </ProblemPage>
      </main>
    ),
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/search', element: <SearchPage /> },
      { path: '/history', element: <HistoryPage /> },
      { path: '/seasons/:year?', element: <SeasonPage /> },
      { path: '/races/:raceId', element: <RacePage /> },
      { path: '/drivers', element: <DriverListPage /> },
      { path: '/drivers/:driverRef', element: <DriverProfilePage /> },
      { path: '/teams', element: <TeamListPage /> },
      { path: '/teams/:teamRef', element: <TeamProfilePage /> },
      {
        path: '/analytics/:year?',
        // The chart library is large, so only the pages with charts load it.
        lazy: async () => {
          const file = await import('../features/analytics/AnalyticsPage')
          return { Component: file.default }
        },
        hydrateFallbackElement: <LoadingPage text="Loading the page…" />,
      },
      {
        path: '/compare',
        lazy: async () => {
          const file = await import('../features/compare/ComparePage')
          return { Component: file.default }
        },
        hydrateFallbackElement: <LoadingPage text="Loading the page…" />,
      },
      {
        path: '/telemetry',
        element: (
          <SessionListPage
            path="/telemetry"
            title="Telemetry"
            text="Lap times and tyres of every finished session since 2023."
          />
        ),
      },
      {
        path: '/telemetry/:year/:sessionKey',
        lazy: async () => {
          const file = await import('../features/telemetry/TelemetryPage')
          return { Component: file.default }
        },
        hydrateFallbackElement: <LoadingPage text="Loading the page…" />,
      },
      {
        path: '/race-control',
        element: (
          <SessionListPage
            path="/race-control"
            title="Race control"
            text="Results and race control messages of every finished session since 2023."
          />
        ),
      },
      { path: '/race-control/:year/:sessionKey', element: <RaceControlPage /> },
      { path: '/circuits', element: <CircuitListPage /> },
      { path: '/circuits/:circuitRef', element: <CircuitPage /> },
      { path: '*', element: <ProblemPage title="This page does not exist" /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
