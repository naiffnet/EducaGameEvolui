import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { bootSync } from './db/serverSync'
import { SyncNotice } from './components/SyncNotice'

// Com servidor configurado, carrega os dados da sessão antes de abrir o app
void bootSync().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <SyncNotice />
      <App />
    </StrictMode>,
  )
})
