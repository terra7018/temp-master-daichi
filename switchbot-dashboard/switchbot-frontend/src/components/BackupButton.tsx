import { useMutation } from '@tanstack/react-query'
import { downloadBackup } from '../lib/api'
import { Button } from './ui/Button'

export function BackupButton({ onError }: { onError: (message: string) => void }) {
  const mutation = useMutation({
    mutationFn: downloadBackup,
    onError: (err) => onError(err instanceof Error ? err.message : String(err)),
  })

  return (
    <Button variant="outline" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
      {mutation.isPending ? 'Downloading...' : 'Download Backup'}
    </Button>
  )
}
