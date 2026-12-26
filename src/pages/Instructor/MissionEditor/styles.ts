import type React from 'react';

export const EMPTY_BOX: React.CSSProperties = { padding: 40, background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', color: 'var(--text-secondary)' };

export const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', padding: '10px 12px', background: 'var(--bg-tertiary)',
  border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 14,
};

export const labelStyle: React.CSSProperties = { display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 };
