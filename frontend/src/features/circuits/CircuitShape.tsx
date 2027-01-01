import { useCircuitMap } from '../../services/api'
import './CircuitShape.css'

// The outline of a circuit, for lists. The name of the circuit is always next to it,
// so screen readers can skip the drawing. Its place stays empty while it loads.
function CircuitShape({ layoutId }: { layoutId?: string }) {
  const { data: map } = useCircuitMap(layoutId)

  return (
    <svg className="circuit-shape" viewBox={map?.viewBox} aria-hidden="true">
      {map && <path d={map.path} />}
    </svg>
  )
}

export default CircuitShape
