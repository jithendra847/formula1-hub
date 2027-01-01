import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LoadingPage } from '../../components/Loading'
import Page from '../../components/Page'
import PageIntro from '../../components/PageIntro'
import Tabs, { type Tab } from '../../components/Tabs'
import { findView } from '../../utils/findView'
import { useLatestPodium } from '../races/raceQueries'
import SessionList from './SessionList'
import './SessionListPage.css'
import { FIRST_SESSION_YEAR } from './sessionQueries'

type SessionListPageProps = {
  // The section of the website, for example "/telemetry".
  path: string
  title: string
  text: string
}

// Choosing a session. Used by Race Control and Telemetry.
function SessionListPage({ path, title, text }: SessionListPageProps) {
  const [searchParams] = useSearchParams()
  const [thisYear] = useState(() => new Date().getFullYear())
  const podium = useLatestPodium()

  if (podium.isPending) return <LoadingPage text="Loading sessions…" />

  const tabs: Tab[] = []
  for (let year = thisYear; year >= FIRST_SESSION_YEAR; year--) {
    tabs.push({ view: String(year), label: String(year) })
  }

  // Start with the season of the latest race. A new year has no sessions yet.
  const latestYear = podium.data?.[0]?.race.year ?? thisYear
  const view = findView(tabs, searchParams.get('view') ?? String(latestYear))

  return (
    <Page>
      <PageIntro title={title}>{text}</PageIntro>

      <Tabs label="Season" tabs={tabs} openView={view} />
      <SessionList path={path} year={Number(view)} />
    </Page>
  )
}

export default SessionListPage
