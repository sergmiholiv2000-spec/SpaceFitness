import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api, type Session } from '../../lib/api'

/** Расписание пользователя (клиент — свои, тренер — по клиентам). */
export function useSessions(from?: string, to?: string) {
  return useQuery({
    queryKey: ['sessions', from ?? '', to ?? ''],
    queryFn: () => api.sessions(from, to),
    select: (d) => d.sessions,
  })
}

/** Обновление статуса тренировки с инвалидацией кэша. */
export function useUpdateSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string
      status: Session['status']
    }) => api.updateSession(id, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['sessions'] })
    },
  })
}

/** Ближайшая предстоящая тренировка. */
export function nextSession(list: Session[]): Session | undefined {
  const now = Date.now()
  return list
    .filter((s) => s.status === 'planned' && new Date(s.scheduled_at).getTime() >= now)
    .sort(
      (a, b) =>
        new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime(),
    )[0]
}
