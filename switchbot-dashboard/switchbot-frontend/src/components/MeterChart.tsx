import { useId, useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatTimestamp } from '../constants/meters';
import type { MeterReading, TimeScale } from '../types/meter';

interface MeterChartProps {
  history: MeterReading[];
  timeScale: TimeScale;
}

interface ChartDatum {
  label: string;
  temperature: number;
}

export function MeterChart({ history, timeScale }: MeterChartProps) {
  const gradientId = useId();

  const data = useMemo<ChartDatum[]>(
    () =>
      history.map((reading) => ({
        label: formatTimestamp(reading.timestamp, timeScale),
        temperature: reading.temperature,
      })),
    [history, timeScale]
  );

  if (data.length === 0) {
    return (
      <div
        className="flex h-[200px] items-center justify-center rounded-md border border-dashed text-xs"
        style={{
          borderColor: 'var(--border-default)',
          color: 'var(--text-muted)',
        }}
      >
        No history data available
      </div>
    );
  }

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="var(--chart-fill)"
                stopOpacity="var(--chart-fill-opacity)"
              />
              <stop offset="95%" stopColor="var(--chart-fill)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: 'var(--chart-axis-text)' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--chart-grid)' }}
            minTickGap={24}
          />
          <YAxis
            tick={{ fontSize: 10, fill: 'var(--chart-axis-text)' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--chart-grid)' }}
            tickFormatter={(value: number) => `${value}°`}
            domain={['auto', 'auto']}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--chart-tooltip-bg)',
              borderColor: 'var(--chart-tooltip-border)',
              color: 'var(--chart-tooltip-text)',
              borderRadius: '0.5rem',
              fontSize: '12px',
            }}
            labelStyle={{ color: 'var(--chart-tooltip-text)', fontWeight: 600 }}
            formatter={(value: unknown) => {
              const num = typeof value === 'number' ? value : Number(value);
              if (Number.isNaN(num)) return ['', 'Temperature'];
              return [`${num.toFixed(1)}°C`, 'Temperature'];
            }}
          />
          <Area
            type="monotone"
            dataKey="temperature"
            stroke="var(--chart-line)"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={{
              r: 2.5,
              fill: 'var(--chart-dot)',
              stroke: 'var(--chart-dot)',
            }}
            activeDot={{
              r: 5,
              fill: 'var(--chart-dot-hover)',
              stroke: 'var(--bg-surface)',
              strokeWidth: 2,
            }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
