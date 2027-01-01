import { useData, usePage } from '../../services/api'
import type { Circuit, CircuitDetails, RaceResult } from '../../types/f1'

export function useCircuits(options: string) {
  return usePage<Circuit>('/circuits', options)
}

export function useCircuit(circuitRef: string) {
  return useData<CircuitDetails>(`/circuits/${circuitRef}`)
}

// The winner of every race at a circuit, newest race first.
export function useCircuitWinners(circuitRef: string) {
  return useData<RaceResult[]>(`/results?circuit=${circuitRef}&position=1&page_size=100`)
}
