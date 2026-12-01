import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'

// 折れ線チャート（fill あり・ツールチップあり）に必要な要素のみ登録してバンドルを小さく保つ
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)
