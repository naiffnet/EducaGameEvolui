/**
 * Datas salvas: `YYYY-MM-DD` (um dia, sem hora) ou ISO completo (um instante).
 * Um dia sem hora é lido ao meio-dia: à meia-noite UTC ele apareceria como a véspera no Brasil.
 */
export const parseDate = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);

/** Data em português; "—" quando não há data. */
export const formatDate = (iso?: string, options?: Intl.DateTimeFormatOptions) =>
  iso ? parseDate(iso).toLocaleDateString('pt-BR', options) : '—';

/** Hora e minuto de um instante. */
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** Dia no formato `YYYY-MM-DD`, em UTC: perto da meia-noite pode diferir do dia no Brasil (pendência em tasks.md). */
export const toISODate = (date = new Date()) => date.toISOString().slice(0, 10);
