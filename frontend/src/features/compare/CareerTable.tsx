import '../../components/DataTable.css'
import { careerFacts } from '../profile/careerFacts'
import type { NamedCareer } from './compareCharts'
import './CareerTable.css'

// The same totals as on the two profiles, next to each other.
function CareerTable({ one, two }: { one: NamedCareer; two: NamedCareer }) {
  const firstFacts = careerFacts(one.career)
  const secondFacts = careerFacts(two.career)

  return (
    <table className="data-table career-table">
      <thead>
        <tr>
          <th>Total</th>
          <th>{one.name}</th>
          <th>{two.name}</th>
        </tr>
      </thead>
      <tbody>
        {firstFacts.map((fact, index) => (
          <tr key={fact.label}>
            <th scope="row">{fact.label}</th>
            {[fact, secondFacts[index]].map((own, column) => (
              <td key={column}>
                <span className="career-table__value">{own.value}</span>
                <span className="career-table__detail">{own.detail}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default CareerTable
