import { useMutation, useQueryClient } from '@tanstack/react-query'
import { triggerRefresh } from '../lib/api'
import { Button } from './ui/Button'

export function RefreshButton({ onError }: { onError: (message: string) => void }) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: triggerRefresh,
    onError: (err) => onError(err instanceof Error ? err.message : String(err)),
    onSettled: () => queryClient.invalidateQueries(),
  })

  return (
    <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
      {mutation.isPending ? 'Refreshing...' : 'Refresh Data'}
    </Button>
  )
}
