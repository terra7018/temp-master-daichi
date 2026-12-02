import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { MeterReading, TimeScale } from '../lib/api'
import { formatTimestamp } from '../lib/format'
import { useTheme } from '../theme/ThemeContext'

interface MeterChartProps {
  history: MeterReading[]
  timeScale: TimeScale
}

export function MeterChart({ history, timeScale }: MeterChartProps) {
  const { chartColors: c } = useTheme()
  const data = history.map((r) => ({
    time: new Date(r.timestamp).getTime(),
    temperature: r.temperature,
    // The backend stores a missing humidity value as 0; plot it as a gap instead of 0%.
    humidity: r.humidity === 0 ? null : r.humidity,
  }))
  const tick = { fontSize: 10, fill: c.axis }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="temperature-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c.temperature} stopOpacity={0.3} />
            <stop offset="100%" stopColor={c.temperature} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
        <XAxis
          dataKey="time"
          type="number"
          scale="time"
          domain={['dataMin', 'dataMax']}
          tickFormatter={(t: number) => formatTimestamp(t, timeScale)}
          tick={tick}
          stroke={c.grid}
          minTickGap={24}
        />
        <YAxis
          yAxisId="temperature"
          tick={tick}
          stroke={c.grid}
          domain={['auto', 'auto']}
          allowDecimals={false}
          tickFormatter={(v: number) => `${Math.round(v)}°`}
          width={44}
        />
        <YAxis
          yAxisId="humidity"
          orientation="right"
          tick={tick}
          stroke={c.grid}
          domain={[0, 100]}
          tickFormatter={(v: number) => `${Math.round(v)}%`}
          width={40}
        />
        <Tooltip
          labelFormatter={(t) => new Date(Number(t)).toLocaleString()}
          formatter={(value, name) =>
            name === 'Temperature' ? `${Number(value).toFixed(1)}°C` : `${Number(value).toFixed(0)}%`
          }
          contentStyle={{
            background: c.tooltipBackground,
            border: `1px solid ${c.tooltipBorder}`,
            borderRadius: 6,
            color: c.tooltipText,
            fontSize: 12,
          }}
          labelStyle={{ color: c.tooltipText }}
        />
        <Area
          yAxisId="temperature"
          type="monotone"
          dataKey="temperature"
          name="Temperature"
          stroke={c.temperature}
          strokeWidth={2}
          fill="url(#temperature-fill)"
          dot={false}
          activeDot={{ r: 4 }}
          isAnimationActive={false}
        />
        <Line
          yAxisId="humidity"
          type="monotone"
          dataKey="humidity"
          name="Humidity"
          stroke={c.humidity}
          strokeWidth={1.5}
          strokeDasharray="4 2"
          dot={false}
          activeDot={{ r: 3 }}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
