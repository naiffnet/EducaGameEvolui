import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { keepDeviceData } from './db/deviceImport'
import { bootSync } from './db/serverSync'
import { ErrorBoundary } from './components/ErrorBoundary'
import { SyncNotice } from './components/SyncNotice'

keepDeviceData()
// Com servidor configurado, carrega os dados da sessão antes de abrir o app
void bootSync().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary>
        <SyncNotice />
        <App />
      </ErrorBoundary>
    </StrictMode>,
  )
})
