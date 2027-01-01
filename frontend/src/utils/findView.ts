import type { Tab } from '../components/Tabs'

// The tab that the address asks for. Without one, or with an unknown one, the first tab.
export function findView(tabs: Tab[], asked: string | null) {
  const tab = tabs.find((tab) => tab.view === asked) ?? tabs[0]
  return tab.view
}
