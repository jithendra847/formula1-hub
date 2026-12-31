import './FactList.css'

export type Fact = {
  label: string
  value: string
  detail?: string
}

// Key facts, such as the champion of a season or the winner of a race.
function FactList({ facts }: { facts: Fact[] }) {
  return (
    <dl className="fact-list">
      {facts.map((fact) => (
        <div className="fact-list__item" key={fact.label}>
          <dt>{fact.label}</dt>
          <dd className="fact-list__value">{fact.value}</dd>
          {fact.detail && <dd className="fact-list__detail">{fact.detail}</dd>}
        </div>
      ))}
    </dl>
  )
}

export default FactList
