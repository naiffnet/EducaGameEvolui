import type React from 'react';
import { formatDate, parseDate } from '../../../lib/dates';

export const sectionTitle: React.CSSProperties = { fontSize: '1.05rem', fontWeight: 800, margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' };

/** "hoje", "ontem", "há 3 dias" ou a data */
export function relativeDate(iso: string, now = new Date()): string {
  const d = parseDate(iso);
  const days = Math.floor((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
  if (days <= 0) return 'hoje';
  if (days === 1) return 'ontem';
  if (days < 7) return `há ${days} dias`;
  return formatDate(iso);
}
