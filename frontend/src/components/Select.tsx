import './Select.css'

export type SelectOption = { value: string; label: string }

type SelectProps = {
  // Read aloud by screen readers.
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}

function Select({ label, value, options, onChange }: SelectProps) {
  return (
    <select
      className="select"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

export default Select
