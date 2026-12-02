import { useMemo } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Reading, TimeScale } from '../lib/api'
import { formatTimestamp } from '../lib/meters'
import { useTheme } from '../theme/ThemeProvider'

interface Props {
  deviceId: string
  history: Reading[] | undefined
  isPending: boolean
  isError: boolean
  timeScale: TimeScale
}

const CHART_HEIGHT = 200

export function MeterChart({ deviceId, history, isPending, isError, timeScale }: Props) {
  const { chartColors: c } = useTheme()
  const data = useMemo(
    () =>
      (history ?? []).map((r) => ({
        t: new Date(r.timestamp).getTime(),
        temperature: r.temperature,
        humidity: r.humidity,
      })),
    [history],
  )

  if (isPending || isError || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg bg-surface-muted text-xs text-muted-foreground"
        style={{ height: CHART_HEIGHT }}
      >
        {isPending ? 'Loading chart...' : isError ? 'Failed to load history' : 'No data for this range'}
      </div>
    )
  }

  const gradientId = `temp-fill-${deviceId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const tick = { fontSize: 10, fill: c.axis }

  return (
    <div data-testid="meter-chart" style={{ height: CHART_HEIGHT }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 5, right: 0, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={c.temperature} stopOpacity={0.35} />
              <stop offset="100%" stopColor={c.temperature} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={c.grid} />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(v: number) => formatTimestamp(v, timeScale)}
            tick={tick}
            stroke={c.grid}
            tickCount={8}
            minTickGap={16}
          />
          <YAxis
            yAxisId="temp"
            tick={tick}
            stroke={c.grid}
            domain={['auto', 'auto']}
            tickFormatter={(v: number) => `${v}°`}
          />
          <YAxis
            yAxisId="hum"
            orientation="right"
            tick={tick}
            stroke={c.grid}
            domain={[0, 100]}
            tickFormatter={(v: number) => `${v}%`}
            width={36}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: c.tooltipBg,
              borderColor: c.tooltipBorder,
              borderRadius: 8,
              fontSize: 12,
              color: c.foreground,
            }}
            labelStyle={{ color: c.foreground }}
            labelFormatter={(v) => new Date(Number(v)).toLocaleString()}
            formatter={(value, name) =>
              name === 'temperature'
                ? [`${Number(value).toFixed(1)}°C`, 'Temperature']
                : [`${value}%`, 'Humidity']
            }
          />
          <Area
            yAxisId="temp"
            type="monotone"
            dataKey="temperature"
            stroke={c.temperature}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
          <Line
            yAxisId="hum"
            type="monotone"
            dataKey="humidity"
            stroke={c.humidity}
            strokeWidth={1.5}
            strokeDasharray="4 3"
            dot={false}
            activeDot={{ r: 3 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
