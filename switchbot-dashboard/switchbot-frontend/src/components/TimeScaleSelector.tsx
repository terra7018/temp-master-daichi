import type { TimeScale } from '../lib/api'
import { TIME_SCALE_OPTIONS } from '../lib/meters'

interface Props {
  value: TimeScale
  onChange: (value: TimeScale) => void
}

export function TimeScaleSelector({ value, onChange }: Props) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium">
      Time Range:
      <select
        id="time-scale-select"
        value={value}
        onChange={(e) => onChange(e.target.value as TimeScale)}
        className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary"
      >
        {TIME_SCALE_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
