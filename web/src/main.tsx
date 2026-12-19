import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import './app/app.css'
import { queryClient } from './app/lib/query'
import { AuthProvider } from './app/auth/AuthContext'
import { TolikProvider } from './app/tolik/TolikProvider'
import { MobileShell } from './app/native/MobileShell'
import App from './App.tsx'

registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TolikProvider>
          <BrowserRouter>
            <MobileShell>
              <App />
            </MobileShell>
          </BrowserRouter>
        </TolikProvider>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
