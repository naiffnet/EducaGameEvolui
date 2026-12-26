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

const brasiliaDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });

/** Dia no formato `YYYY-MM-DD`, no fuso de Brasília. */
export const toISODate = (date = new Date()) => brasiliaDay.format(date);

/** Meia-noite da segunda-feira desta semana, em Brasília. */
export function startOfWeek(now = new Date()): Date {
  const start = new Date(`${toISODate(now)}T00:00:00-03:00`);
  // Meia-noite em Brasília são 3h UTC do mesmo dia
  start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
  return start;
}

/** Último segundo do dia em Brasília: até quando vale um prazo que só tem o dia. */
export const endOfDay = (day: string) => new Date(`${day}T23:59:59-03:00`);

/** Instante em que um prazo vence; prazos salvos só com o dia valem até o fim dele. */
export const deadline = (iso: string) => (iso.length === 10 ? endOfDay(iso) : new Date(iso));
