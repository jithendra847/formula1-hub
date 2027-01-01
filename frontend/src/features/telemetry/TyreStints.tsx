import { Loading } from '../../components/Loading'
import { Message } from '../../components/Message'
import '../../components/Section.css'
import type { SessionDriver, Stint } from '../../types/openf1'
import { driverName } from '../../utils/format'
import OpenF1Error from '../sessions/OpenF1Error'
import './telemetry.css'
import { useStints } from './telemetryQueries'

const COMPOUNDS = ['SOFT', 'MEDIUM', 'HARD', 'INTERMEDIATE', 'WET']

// "SOFT" becomes "Soft". Testing also has tyres that are not known.
function tyreName(compound: string | null) {
  if (!compound || !COMPOUNDS.includes(compound)) return 'Unknown'
  return compound[0] + compound.slice(1).toLowerCase()
}

function describe(stint: Stint) {
  const laps = `laps ${stint.lap_start} to ${stint.lap_end}`
  const age = stint.tyre_age_at_start
    ? `, ${stint.tyre_age_at_start} laps old at the start`
    : ''
  return `${tyreName(stint.compound)}, ${laps}${age}`
}

type TyreStintsProps = {
  sessionKey: string
  // In the order in which they finished.
  drivers: SessionDriver[]
}

// One bar for each driver. Every part of it is one set of tyres.
function TyreStints({ sessionKey, drivers }: TyreStintsProps) {
  const stints = useStints(sessionKey)

  if (stints.isPending) return <Loading text="Loading the tyres…" />
  if (stints.isError) return <OpenF1Error />
  if (stints.data.length === 0) {
    return <Message title="OpenF1 has no tyre data for this session." />
  }

  const lastLap = Math.max(...stints.data.map((stint) => stint.lap_end))
  const usedTyres = [...new Set(stints.data.map((stint) => tyreName(stint.compound)))]

  return (
    <section className="section">
      <h2>Tyres</h2>
      <p className="section__text">
        Each part of a bar is one set of tyres, from lap 1 to lap {lastLap}. Where a bar
        is empty, the driver had stopped or OpenF1 has no data.
      </p>

      <ul className="tyre-legend">
        {usedTyres.map((name) => (
          <li key={name}>
            <span className={`tyre tyre--${name.toLowerCase()}`}>{name[0]}</span>
            {name}
          </li>
        ))}
      </ul>

      <ul className="tyre-rows">
        {drivers.map((driver) => {
          const own = stints.data.filter(
            (stint) => stint.driver_number === driver.driver_number,
          )
          const changes = own.slice(1).map((stint) => stint.lap_start)

          return (
            <li key={driver.driver_number} className="tyre-row">
              <div>
                <span className="tyre-row__name">{driverName(driver)}</span>
                {changes.length > 0 && (
                  <span className="tyre-row__changes">
                    New tyres on lap {changes.join(', ')}
                  </span>
                )}
              </div>
              <ul className="tyre-row__bar">
                {own.map((stint) => {
                  const name = tyreName(stint.compound)
                  const share = (stint.lap_end - stint.lap_start + 1) / lastLap

                  return (
                    <li
                      key={stint.stint_number}
                      className={`tyre tyre--${name.toLowerCase()}`}
                      title={describe(stint)}
                      aria-label={describe(stint)}
                      style={{
                        left: `${((stint.lap_start - 1) / lastLap) * 100}%`,
                        // Two pixels of space before the next set of tyres.
                        width: `calc(${share * 100}% - 2px)`,
                      }}
                    >
                      {/* A short part has no room for the letter. */}
                      {share > 0.07 && name[0]}
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default TyreStints
