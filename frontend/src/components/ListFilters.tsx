import { useSearchParams } from 'react-router-dom'
import { useChangeAddress } from '../utils/useChangeAddress'
import './ListFilters.css'
import Select, { type SelectOption } from './Select'

type ListFiltersProps = {
  filterBy: 'nationality' | 'country'
  // The first choice, for example "All nationalities".
  allLabel: string
  values: string[]
  // The value is "sort_by" or "sort_by order", for example "date_of_birth desc".
  // The normal order has an empty value.
  sortOptions: SelectOption[]
}

// The filter and the order of a list page. Both become part of the address.
function ListFilters({ filterBy, allLabel, values, sortOptions }: ListFiltersProps) {
  const [searchParams] = useSearchParams()
  const changeAddress = useChangeAddress()

  const sortBy = searchParams.get('sort_by') ?? ''
  const order = searchParams.get('order') ?? ''

  return (
    <div className="list-filters">
      <Select
        label={`Filter by ${filterBy}`}
        value={searchParams.get(filterBy) ?? ''}
        options={[
          { value: '', label: allLabel },
          ...values.map((value) => ({ value, label: value })),
        ]}
        onChange={(value) => changeAddress({ [filterBy]: value })}
      />
      <Select
        label="Order"
        value={`${sortBy} ${order}`.trim()}
        options={sortOptions}
        onChange={(value) => {
          const [newSortBy, newOrder = ''] = value.split(' ')
          changeAddress({ sort_by: newSortBy, order: newOrder })
        }}
      />
    </div>
  )
}

export default ListFilters
