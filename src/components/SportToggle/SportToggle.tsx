import type { SportFilter } from '../../lib/gamification/xp'

type Props = {
  value: SportFilter
  onChange: (value: SportFilter) => void
}

const OPTIONS: { value: SportFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'run', label: 'Runs' },
  { value: 'ride', label: 'Rides' },
]

function SportToggle({ value, onChange }: Props) {
  return (
    <div className="sport-toggle">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`sport-toggle__btn${value === option.value ? ' is-active' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default SportToggle
