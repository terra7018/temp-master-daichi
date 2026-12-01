import type { Meter, TimeScale } from '../api/types'
import { MeterCard } from './MeterCard'
import styles from './StaleMetersSection.module.css'

interface StaleMetersSectionProps {
  meters: Meter[]
  timeScale: TimeScale
}

/** 1週間以上更新されていないメーターをまとめて表示する */
export function StaleMetersSection({ meters, timeScale }: StaleMetersSectionProps) {
  if (meters.length === 0) return null

  return (
    <section className={styles.section} aria-labelledby="stale-meters-title" data-testid="stale-meters">
      <header className={styles.header}>
        <h2 id="stale-meters-title" className={styles.title}>
          <span aria-hidden="true">⚠</span> 未更新のメーター
        </h2>
        <p className={styles.subtitle}>1週間以上更新されていないデバイス</p>
      </header>
      <div className={styles.panel}>
        <div className="meter-grid">
          {meters.map((meter) => (
            <MeterCard key={meter.device_id} meter={meter} timeScale={timeScale} isStale />
          ))}
        </div>
      </div>
    </section>
  )
}
