import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api, describeError } from '../lib/api'
import { showToast } from '../lib/toast'
import { queryKeys } from './useDashboardData'

export function useRefreshMeters() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.refreshMeters,
    onSuccess: (data) => showToast(data.message, 'success', 'refresh'),
    onError: (error) => showToast(`Failed to refresh: ${describeError(error)}`, 'error', 'refresh'),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.meters }),
        queryClient.invalidateQueries({ queryKey: queryKeys.status }),
        queryClient.invalidateQueries({ queryKey: queryKeys.allHistory }),
      ]),
  })
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function useDownloadBackup() {
  return useMutation({
    // Save inside mutationFn so the Blob is not retained as mutation data.
    mutationFn: async () => {
      const { blob, filename } = await api.downloadBackup()
      saveBlob(blob, filename)
      return filename
    },
    onError: (error) => showToast(`Failed to download backup: ${describeError(error)}`, 'error', 'backup'),
  })
}
