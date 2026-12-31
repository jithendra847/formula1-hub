import { useEffect } from 'react'

// The name of the page in the browser tab, for example "Teams | F1 Hub".
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | F1 Hub`
  }, [title])
}
