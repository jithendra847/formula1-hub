import { useSearchParams } from 'react-router-dom'

// Changes some options in the address of a list and keeps the others, for example
// from /drivers?search=hill to /drivers?search=hill&nationality=British.
// An empty value removes the option.
export function useChangeAddress() {
  const [searchParams, setSearchParams] = useSearchParams()

  return function changeAddress(changes: Record<string, string>) {
    const params = new URLSearchParams(searchParams)
    params.delete('page') // The new list starts at its first page.

    for (const [name, value] of Object.entries(changes)) {
      if (value) params.set(name, value)
      else params.delete(name)
    }
    setSearchParams(params, { preventScrollReset: true })
  }
}
