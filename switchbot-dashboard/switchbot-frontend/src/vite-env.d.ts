/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API のベースURL。未設定時は同一オリジン */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
