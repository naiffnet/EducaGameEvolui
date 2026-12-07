import type {
  AttendanceActionKind, AttendanceCase, AttendanceCaseAction, AttendanceCaseStatus, AttendancePolicy, AttendanceRecord, User,
} from '../types';

/**
 * Busca ativa escolar dentro da escola: identifica alunos em risco de abandono a partir da
 * chamada e acompanha cada caso (cartilha CNMP "Todos na Escola", 2021; Resolução CNE/CEB
 * nº 7/2025, art. 14, I). Funções puras, sem banco.
 *
 * A cartilha não fixa um número de faltas: cada rede define o seu. Por isso os limites ficam em
 * `AttendancePolicy`, editável pela escola; os valores abaixo são só o ponto de partida.
 */
export const DEFAULT_ATTENDANCE_POLICY: AttendancePolicy = {
  consecutiveAbsences: 5,
  absencesInWindow: 7,
  windowDays: 30,
  minAttendanceRate: 75,
};

/** Dias de chamada antes de alertar pela porcentagem (poucos dias distorcem o número) */
export const MIN_DAYS_FOR_RATE = 10;
/** Acompanhamento depois do retorno (CNMP, p. 56: "um período de um ano") */
export const FOLLOW_UP_DAYS = 365;

const DAY = 24 * 60 * 60 * 1000;

export type RiskLevel = 'HIGH' | 'MEDIUM' | 'NONE';

export interface StudentAttendanceSummary {
  studentId: string;
  total: number;
  present: number;
  absences: number;
  justified: number;
  /** Faltas sem justificativa */
  unjustified: number;
  /** Presença sobre os dias registrados (falta justificada conta como falta: a LDB exige 75% de presença) */
  rate: number | null;
  /** Faltas sem justificativa seguidas, contando da chamada mais recente para trás */
  consecutiveUnjustified: number;
  /** Faltas sem justificativa dentro da janela da política */
  unjustifiedInWindow: number;
  lastPresence?: string;
  risk: RiskLevel;
  reasons: string[];
}

const toTime = (date: string) => new Date(date.length === 10 ? `${date}T12:00:00` : date).getTime();

export function summarizeStudentAttendance(
  studentId: string,
  records: AttendanceRecord[],
  now: Date,
  policy: AttendancePolicy = DEFAULT_ATTENDANCE_POLICY,
): StudentAttendanceSummary {
  const mine = records.filter(r => r.studentId === studentId).sort((a, b) => b.date.localeCompare(a.date));
  const total = mine.length;
  const present = mine.filter(r => r.present).length;
  const absencesList = mine.filter(r => !r.present);
  const justified = absencesList.filter(r => !!r.justification?.trim()).length;
  const unjustified = absencesList.length - justified;

  let consecutiveUnjustified = 0;
  for (const r of mine) {
    if (r.present) break;
    if (r.justification?.trim()) continue; // falta justificada não quebra nem soma a sequência
    consecutiveUnjustified++;
  }

  const windowStart = now.getTime() - policy.windowDays * DAY;
  const unjustifiedInWindow = absencesList.filter(r => !r.justification?.trim() && toTime(r.date) >= windowStart).length;
  const rate = total > 0 ? Math.round((present / total) * 100) : null;

  const reasons: string[] = [];
  let risk: RiskLevel = 'NONE';
  if (consecutiveUnjustified >= policy.consecutiveAbsences) {
    risk = 'HIGH';
    reasons.push(`${consecutiveUnjustified} faltas seguidas sem justificativa`);
  }
  if (rate !== null && total >= MIN_DAYS_FOR_RATE && rate < policy.minAttendanceRate) {
    risk = 'HIGH';
    reasons.push(`Frequência de ${rate}% (mínimo ${policy.minAttendanceRate}%)`);
  }
  if (unjustifiedInWindow >= policy.absencesInWindow) {
    if (risk === 'NONE') risk = 'MEDIUM';
    reasons.push(`${unjustifiedInWindow} faltas sem justificativa em ${policy.windowDays} dias`);
  } else if (risk === 'NONE' && consecutiveUnjustified >= Math.max(2, policy.consecutiveAbsences - 2)) {
    risk = 'MEDIUM';
    reasons.push(`${consecutiveUnjustified} faltas seguidas sem justificativa`);
  }

  return {
    studentId, total, present, absences: absencesList.length, justified, unjustified, rate,
    consecutiveUnjustified, unjustifiedInWindow, lastPresence: mine.find(r => r.present)?.date, risk, reasons,
  };
}

export const OPEN_CASE_STATUSES: AttendanceCaseStatus[] = ['OPEN', 'FAMILY_CONTACTED', 'REFERRED'];

export function isCaseActive(c: AttendanceCase): boolean {
  return c.status !== 'CLOSED';
}

/** Alunos em risco que ainda não têm caso aberto ou em acompanhamento: a lista de "alertas novos". */
export function findStudentsNeedingCase(
  students: User[],
  records: AttendanceRecord[],
  cases: AttendanceCase[],
  now: Date,
  policy: AttendancePolicy = DEFAULT_ATTENDANCE_POLICY,
): StudentAttendanceSummary[] {
  const withActiveCase = new Set(cases.filter(isCaseActive).map(c => c.studentId));
  return students
    .filter(s => s.enrollmentStatus !== 'TRANSFERRED' && s.leftAfterSchoolYear === undefined &&!withActiveCase.has(s.id))
    .map(s => summarizeStudentAttendance(s.id, records, now, policy))
    .filter(s => s.risk !== 'NONE')
    .sort((a, b) => (a.risk === b.risk ? b.consecutiveUnjustified - a.consecutiveUnjustified : a.risk === 'HIGH' ? -1 : 1));
}

export const CASE_STATUS_LABELS: Record<AttendanceCaseStatus, string> = {
  OPEN: 'Alerta aberto',
  FAMILY_CONTACTED: 'Família contatada',
  REFERRED: 'Encaminhado à rede de proteção',
  FOLLOW_UP: 'Retornou · em acompanhamento',
  CLOSED: 'Encerrado',
};

export const ACTION_LABELS: Record<AttendanceActionKind, string> = {
  FAMILY_CONTACT: 'Contato com a família',
  HOME_VISIT: 'Visita domiciliar',
  SCHOOL_MEETING: 'Reunião na escola',
  CONSELHO_TUTELAR: 'Comunicação ao Conselho Tutelar',
  PROTECTION_NETWORK: 'Encaminhamento à rede (saúde, assistência social)',
  NOTE: 'Anotação',
  RETURNED: 'Retorno do aluno à escola',
  CLOSED: 'Encerramento do caso',
};

/** Ações que se pode registrar em cada situação do caso */
export function allowedActions(status: AttendanceCaseStatus): AttendanceActionKind[] {
  switch (status) {
    case 'OPEN':
    case 'FAMILY_CONTACTED':
    case 'REFERRED':
      return ['FAMILY_CONTACT', 'HOME_VISIT', 'SCHOOL_MEETING', 'CONSELHO_TUTELAR', 'PROTECTION_NETWORK', 'NOTE', 'RETURNED', 'CLOSED'];
    case 'FOLLOW_UP':
      return ['FAMILY_CONTACT', 'SCHOOL_MEETING', 'NOTE', 'CLOSED'];
    case 'CLOSED':
      return [];
  }
}

/**
 * Aplica uma ação ao caso e devolve o caso atualizado. A situação avança com a ação mais forte já
 * tomada (encaminhamento > contato), o retorno inicia 1 ano de acompanhamento e o encerramento é final.
 */
export function applyCaseAction(c: AttendanceCase, action: AttendanceCaseAction): AttendanceCase {
  if (!allowedActions(c.status).includes(action.kind)) return c;
  const next: AttendanceCase = { ...c, actions: [...c.actions, action] };
  switch (action.kind) {
    case 'FAMILY_CONTACT':
    case 'HOME_VISIT':
    case 'SCHOOL_MEETING':
      if (c.status === 'OPEN') next.status = 'FAMILY_CONTACTED';
      break;
    case 'CONSELHO_TUTELAR':
    case 'PROTECTION_NETWORK':
      next.status = 'REFERRED';
      break;
    case 'RETURNED':
      next.status = 'FOLLOW_UP';
      next.returnedAt = action.at;
      next.followUpUntil = new Date(new Date(action.at).getTime() + FOLLOW_UP_DAYS * DAY).toISOString();
      break;
    case 'CLOSED':
      next.status = 'CLOSED';
      next.closedAt = action.at;
      break;
    case 'NOTE':
      break;
  }
  return next;
}

/** Faltas registradas depois do retorno: sinal de que o acompanhamento precisa de atenção */
export function absencesSinceReturn(c: AttendanceCase, records: AttendanceRecord[]): number {
  if (!c.returnedAt) return 0;
  const since = c.returnedAt.slice(0, 10);
  return records.filter(r => r.studentId === c.studentId && !r.present && !r.justification?.trim() && r.date >= since).length;
}

/** Dias que faltam para terminar o acompanhamento de 1 ano (0 se já terminou) */
export function followUpDaysLeft(c: AttendanceCase, now: Date): number {
  if (!c.followUpUntil) return 0;
  return Math.max(0, Math.ceil((new Date(c.followUpUntil).getTime() - now.getTime()) / DAY));
}
