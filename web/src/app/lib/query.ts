import { QueryClient } from '@tanstack/react-query'

/** Общий клиент React Query для приложения. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
