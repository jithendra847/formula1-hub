import type { ReactNode } from 'react'
import PageHeader from '../../components/PageHeader'
import RelatedLinks from '../../components/RelatedLinks'
import YearPicker from '../../components/YearPicker'
import { useSeasonFacts } from './useSeasonFacts'

type SeasonHeaderProps = {
  label: string
  path: string
  year: number
  years: number[]
  view: string
  // A link to the other page about this season.
  children: ReactNode
  // Texts about the season: one below the links, one below the facts.
  story?: ReactNode
  about?: ReactNode
}

// The year with its champions. Shared by the season page and the analytics page.
function SeasonHeader({
  label,
  path,
  year,
  years,
  view,
  children,
  story,
  about,
}: SeasonHeaderProps) {
  const facts = useSeasonFacts(year)

  return (
    <PageHeader label={label} title={String(year)} facts={facts} picture={about}>
      <YearPicker path={path} year={year} years={years} view={view} />
      <RelatedLinks>{children}</RelatedLinks>
      {story}
    </PageHeader>
  )
}

export default SeasonHeader
