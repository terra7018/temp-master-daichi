import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// 開発時、VITE_API_URL が未設定なら /api をローカルの FastAPI へプロキシして同一オリジンとして扱う。
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_DEV_PROXY_TARGET || 'http://localhost:8000'

  return {
    plugins: [react()],
    server: {
      proxy: env.VITE_API_URL
        ? undefined
        : {
            '/api': { target: proxyTarget, changeOrigin: true },
          },
    },
  }
})
