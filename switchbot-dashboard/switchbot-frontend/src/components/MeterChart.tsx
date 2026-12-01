import type { ChartData, ChartOptions } from 'chart.js'
import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import type { MeterReading, TimeScale } from '../api/types'
import { readCssVar } from '../lib/cssVar'
import { formatTimestamp } from '../lib/format'
import { useTheme } from '../theme/useTheme'
import styles from './MeterChart.module.css'

interface ChartColors {
  line: string
  fill: string
  pointHover: string
  grid: string
  text: string
}

/** チャートの配色はテーマの CSS 変数から取得する（フォールバックは旧実装の配色） */
function readChartColors(): ChartColors {
  return {
    line: readCssVar('--chart-line', '#d9534f'),
    fill: readCssVar('--chart-fill', 'rgba(217, 83, 79, 0.15)'),
    pointHover: readCssVar('--chart-point-hover', '#5bc0de'),
    grid: readCssVar('--chart-grid', 'rgba(0, 0, 0, 0.05)'),
    text: readCssVar('--chart-text', '#777'),
  }
}

interface MeterChartProps {
  history: MeterReading[]
  timeScale: TimeScale
  label: string
}

export function MeterChart({ history, timeScale, label }: MeterChartProps) {
  const { resolvedTheme } = useTheme()
  // resolvedTheme が変わったら CSS 変数を読み直す（値自体は DOM から取得するため依存配列にのみ登場する）
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  const colors = useMemo(() => readChartColors(), [resolvedTheme])

  const data = useMemo<ChartData<'line'>>(
    () => ({
      labels: history.map((reading) => formatTimestamp(reading.timestamp, timeScale)),
      datasets: [
        {
          label: 'Temperature (C)',
          data: history.map((reading) => reading.temperature),
          borderColor: colors.line,
          backgroundColor: colors.fill,
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: colors.line,
          pointBorderColor: colors.line,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: colors.pointHover,
          fill: true,
          tension: 0.4,
        },
      ],
    }),
    [history, timeScale, colors],
  )

  const options = useMemo<ChartOptions<'line'>>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: 'index',
          intersect: false,
          callbacks: {
            label: (ctx) => {
              const v = ctx.parsed.y
              if (v === null || v === undefined) return ''
              return `${v.toFixed(1)}\u00b0C`
            },
          },
        },
      },
      scales: {
        x: {
          display: true,
          grid: { display: true, color: colors.grid },
          border: { color: colors.grid },
          ticks: { maxTicksLimit: 8, font: { size: 10 }, color: colors.text },
        },
        y: {
          display: true,
          grid: { display: true, color: colors.grid },
          border: { color: colors.grid },
          ticks: {
            font: { size: 10 },
            color: colors.text,
            callback: (value) => `${value}\u00b0`,
          },
        },
      },
    }),
    [colors],
  )

  return (
    <div className={styles.wrap}>
      <Line data={data} options={options} aria-label={`${label} の温度推移`} role="img" />
    </div>
  )
}
