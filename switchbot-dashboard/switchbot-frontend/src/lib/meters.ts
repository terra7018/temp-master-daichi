import type { Meter } from '../api/types'

/** これ以上更新がないメーターを「未更新」とみなす閾値（7日） */
export const STALE_METER_THRESHOLD_MS = 7 * 24 * 60 * 60 * 1000

/** SwitchBot 上のデバイス名 → ダッシュボード表示名 */
export const DISPLAY_NAMES: Readonly<Record<string, string>> = {
  'Bedroom Meter': '第1蒸留塔 (T-101)',
  'Living Meter': '第2蒸留塔 (T-102)',
  '2世': '反応器 (R-201)',
  '夢男': '熱交換器 (E-301)',
  '夢': '熱交換器 (E-302)',
  'アワコ': '冷却塔 (CT-401)',
  'ジャガ百万石': '加熱炉 (H-501)',
  'ネズミ': 'コンプレッサー (C-601)',
  'バロン': '遠心分離機 (S-701)',
  'ゴンタ': '混合槽 (M-801)',
  '蛇棚': '貯蔵タンク (TK-901)',
  '中華棚': '貯蔵タンク (TK-902)',
  'へておケージ': '配管ライン (PL-1001)',
  '外': '屋外モニター (EM-1101)',
  'インキュベーター': '乾燥機 (D-1201)',
  'ビアク': '吸収塔 (A-1301)',
  'ブロッチ Hot Spot': 'フレアスタック (FS-1401)',
  'マダラアオジタ': 'ボイラー (B-1501)',
  'Study Hub': '制御盤 (CP-1601)',
  'Livingroom Hub': '制御盤 (CP-1602)',
  'Bedroom Hub': '制御盤 (CP-1603)',
  'ガー子ケージ': '配管ライン (PL-1002)',
  '極道': '粉砕機 (G-1701)',
}

export function getDisplayName(deviceName: string): string {
  return Object.hasOwn(DISPLAY_NAMES, deviceName) ? DISPLAY_NAMES[deviceName] : deviceName
}

/** 最終更新が無い・不正・7日以上前のメーターを未更新と判定する */
export function isStaleMeter(meter: Meter, now: number = Date.now()): boolean {
  if (!meter.last_updated) return true
  const lastUpdated = new Date(meter.last_updated).getTime()
  if (Number.isNaN(lastUpdated)) return true
  return now - lastUpdated >= STALE_METER_THRESHOLD_MS
}

/** メーターを稼働中と未更新に振り分ける（元の並び順は維持） */
export function partitionMeters(
  meters: Meter[],
  now: number = Date.now(),
): { active: Meter[]; stale: Meter[] } {
  const active: Meter[] = []
  const stale: Meter[] = []
  for (const meter of meters) {
    ;(isStaleMeter(meter, now) ? stale : active).push(meter)
  }
  return { active, stale }
}
