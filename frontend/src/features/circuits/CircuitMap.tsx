import { useCircuitMap } from '../../services/api'
import './CircuitMap.css'

type CircuitMapProps = {
  layoutId?: string
  name: string
  // The DRS zones of this year. Without a year: the last ones there were.
  year?: number
}

// A large map of a circuit with a legend. What is not known is left out.
function CircuitMap({ layoutId, name, year }: CircuitMapProps) {
  const { data: map } = useCircuitMap(layoutId)
  if (!map) return null

  const { start, drs = {} } = map
  const drsYear = year ?? Object.keys(drs).at(-1)
  const zones = (drsYear && drs[drsYear]) || []

  return (
    <figure className="circuit-map">
      <svg viewBox={map.viewBox} role="img" aria-label={`Map of ${name}`}>
        <path className="circuit-map__track" d={map.path} />
        {zones.map((zone) => (
          <path key={zone} className="circuit-map__drs" d={zone} />
        ))}
        {start && (
          <g transform={`translate(${start.x} ${start.y}) rotate(${start.angle})`}>
            <path className="circuit-map__start" d="M0 -17V17" />
            <path className="circuit-map__arrow" d="M8 -11L28 0L8 11Z" />
          </g>
        )}
      </svg>

      {start && (
        <figcaption className="circuit-map__legend">
          <span className="circuit-map__key circuit-map__key--start">
            Start line and direction
          </span>
          {zones.length > 0 && (
            <span className="circuit-map__key circuit-map__key--drs">
              DRS {zones.length === 1 ? 'zone' : 'zones'} in {drsYear}
            </span>
          )}
          {zones.length > 0 && (
            <span>
              In a DRS zone a driver close behind another car could open the rear wing to
              go faster. It was used from 2011 to 2025.
            </span>
          )}
        </figcaption>
      )}
    </figure>
  )
}

export default CircuitMap
