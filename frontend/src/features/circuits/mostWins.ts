import type { Fact } from '../../components/FactList'

// Finds the name that appears most often in a list of winners. Several names
// can be equal. Returns nothing when nobody has won twice.
export function mostWins(label: string, winners: string[]): Fact[] {
  const wins: Record<string, number> = {}
  for (const name of winners) {
    wins[name] = (wins[name] ?? 0) + 1
  }

  const most = Math.max(...Object.values(wins))
  if (most < 2) return []

  const names = Object.keys(wins).filter((name) => wins[name] === most)
  return [{ label, value: names.join(', '), detail: `${most} wins` }]
}
