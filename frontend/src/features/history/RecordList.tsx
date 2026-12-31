import { Link } from 'react-router-dom'
import type { RecordEntry } from '../../types/f1'
import { fullName } from '../../utils/format'

type RecordListProps = {
  title: string
  // The highest number first.
  records: RecordEntry[]
}

function RecordList({ title, records }: RecordListProps) {
  return (
    <section>
      <h2 className="record-list__title">{title}</h2>

      <ol className="record-list">
        {records.map(({ driver, constructor: team, count }) => {
          // Everyone with the same number has the same place: 1, 1, 3.
          const place = records.findIndex((record) => record.count === count) + 1

          return (
            <li
              key={driver?.driver_ref ?? team?.constructor_ref}
              className={place === 1 ? 'record record--first' : 'record'}
            >
              <span className="record__place">{place}</span>
              <Link
                to={
                  driver
                    ? `/drivers/${driver.driver_ref}`
                    : `/teams/${team?.constructor_ref}`
                }
                className="record__name"
              >
                {driver ? fullName(driver) : team?.name}
              </Link>
              <span className="record__count">{count}</span>
              <span
                className="record__bar"
                style={{ width: `${(count / records[0].count) * 100}%` }}
              />
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default RecordList
