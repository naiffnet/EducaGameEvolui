import React, { useEffect, useState } from 'react';
import { SYNC_NOTICE_EVENT, takeSyncNotice } from '../db/serverSync';

/** Aviso do servidor deixado antes de recarregar a página (permissão recusada, sessão expirada, sem rede) */
export const SyncNotice: React.FC = () => {
  const [message, setMessage] = useState<string | null>(() => takeSyncNotice());
  useEffect(() => {
    const show = () => { const m = takeSyncNotice(); if (m) setMessage(m); };
    window.addEventListener(SYNC_NOTICE_EVENT, show);
    return () => window.removeEventListener(SYNC_NOTICE_EVENT, show);
  }, []);
  if (!message) return null;
  return (
    <div role="alert" style={{
      position: 'fixed', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 10000, maxWidth: 560,
      display: 'flex', gap: 12, alignItems: 'center', padding: '10px 16px', borderRadius: 10,
      background: 'var(--bg-secondary, #fff)', color: 'var(--text-primary, #111)', border: '1px solid var(--warning, #d97706)',
      boxShadow: '0 6px 24px rgba(0,0,0,0.18)', fontSize: 14,
    }}>
      <span>{message}</span>
      <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => setMessage(null)}>Fechar</button>
    </div>
  );
};
