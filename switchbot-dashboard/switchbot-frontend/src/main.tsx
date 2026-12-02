import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { describeError } from './lib/api'
import { dismissToast, showToast } from './lib/toast'
import { ThemeProvider } from './theme/ThemeProvider'

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: { errorMessage?: string }
  }
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    // Surface every failed query; one toast per query key so polling doesn't stack duplicates.
    onError: (error, query) => {
      const prefix = query.meta?.errorMessage ?? 'Request failed'
      showToast(`${prefix}: ${describeError(error)}`, 'error', `query:${query.queryHash}`)
    },
    onSuccess: (_data, query) => dismissToast(`query:${query.queryHash}`),
  }),
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
)
