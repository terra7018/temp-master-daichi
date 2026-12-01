# switchbot-frontend

Temp Master Dashboard のフロントエンド（Vite + React 18 + TypeScript）。

## 構成

| ディレクトリ | 内容 |
| --- | --- |
| `src/api/` | API クライアント（`fetch` ラッパー）とレスポンス型 |
| `src/hooks/` | TanStack Query のフック（一覧・ステータスの並列ポーリング、メーター別履歴） |
| `src/components/` | UI コンポーネント（`Navbar`, `ControlsPanel`, `StatusBar`, `RateLimitWarning`, `MeterCard`, `StaleMetersSection`, `MeterChart` など） |
| `src/theme/` | テーマ（ライト / ダーク / システム）の状態管理 |
| `src/lib/` | 表示名マッピング・stale 判定・日時フォーマット・Chart.js 登録 |
| `legacy/` | 移行前の jQuery + Bootstrap 3 版（参照用。ビルド・配信対象外） |

## 開発

```bash
npm install
npm run dev      # http://localhost:5173
```

`VITE_API_URL` が未設定の場合、開発サーバーは `/api` を `http://localhost:8000`（`VITE_DEV_PROXY_TARGET` で変更可）へプロキシする。
先にバックエンドを起動しておくこと。

```bash
cd ../switchbot-backend
poetry run fastapi dev app/main.py
```

### 環境変数

`.env.example` を `.env` にコピーして設定する。

| 変数 | 説明 |
| --- | --- |
| `VITE_API_URL` | API のベースURL（末尾スラッシュなし）。未設定時は同一オリジン |
| `VITE_DEV_PROXY_TARGET` | 開発サーバーのプロキシ先（`VITE_API_URL` 未設定時のみ有効） |

別オリジンの API を指定した場合、バックエンドの CORS 設定で `Content-Disposition` が公開されていないと、バックアップのファイル名は既定の `switchbot_backup.db` になる。

## テーマ

- `src/index.css` で `:root` / `[data-theme='light']` / `[data-theme='dark']` に CSS カスタムプロパティを定義している。
- ナビバーのセレクタで `ライト` / `ダーク` / `システム` を選択でき、選択は `localStorage`（キー: `temp-master:theme`）に保存される。
- `システム` は `prefers-color-scheme` に追従し、OS 側の変更も即時反映する。
- `<html data-theme>` には実際に適用されるテーマ（`light` / `dark`）、`<html data-theme-preference>` にはユーザーの選択値が入る。
- チャートの線・グリッド・文字色は `--chart-*` 変数から実行時に読み取る。

## ビルド・配信

```bash
npm run lint
npm run build    # tsc -b && vite build → dist/
```

本番では `switchbot-dashboard/Dockerfile` の Node ステージで `dist/` を生成し、FastAPI の `static/` として配信する。
ローカルで FastAPI から配信する場合はシンボリックリンクを張る。

```bash
ln -sfn ../switchbot-frontend/dist ../switchbot-backend/static
```
