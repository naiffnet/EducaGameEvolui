import type React from 'react';

export const card: React.CSSProperties = { border: '1px solid var(--border)', borderRadius: 14, background: 'var(--bg-secondary)', padding: 16 };
export const chip = (active: boolean): React.CSSProperties => ({
  padding: '6px 12px', borderRadius: 999, border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem',
  background: active ? 'var(--primary)' : 'transparent', color: active ? '#fff' : 'var(--text-secondary)',
});
