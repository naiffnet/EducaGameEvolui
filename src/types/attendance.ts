/** Registro de presença/falta de um estudante numa data. Chave natural: studentId + date */
export interface AttendanceRecord {
  id: string;
  studentId: string;
  schoolClass: string;
  date: string; // formato YYYY-MM-DD
  present: boolean;
  /** Uma vez true, nunca volta a false — garante que o XP de presença nunca é concedido duas vezes no mesmo dia, mesmo que present seja alternado várias vezes */
  xpGranted: boolean;
  recordedByInstructorId: string;
  recordedAt: string; // ISO datetime
  /** Motivo da falta informado pela família ou escola (atestado, luto…). Falta justificada não conta para o alerta de busca ativa. */
  justification?: string;
}

/**
 * Caso de acompanhamento de um aluno infrequente (cartilha CNMP "Todos na Escola";
 * Resolução CNE/CEB nº 7/2025, art. 14, I). Segue o fluxo: alerta → contato com a família →
 * encaminhamento à rede de proteção → retorno → acompanhamento por 1 ano → encerramento.
 */
export interface AttendanceCase {
  id: string;
  studentId: string;
  studentName: string;
  schoolClass?: string;
  status: AttendanceCaseStatus;
  /** Motivo do alerta no momento da abertura (ex: "5 faltas seguidas sem justificativa") */
  reason: string;
  openedAt: string; // ISO
  openedById: string;
  openedByName: string;
  actions: AttendanceCaseAction[];
  /** Data do retorno à escola */
  returnedAt?: string;
  /** Fim do acompanhamento após o retorno (retorno + 1 ano, CNMP p. 56) */
  followUpUntil?: string;
  closedAt?: string;
}

export type AttendanceCaseStatus = 'OPEN' | 'FAMILY_CONTACTED' | 'REFERRED' | 'FOLLOW_UP' | 'CLOSED';

export type AttendanceActionKind =
  | 'FAMILY_CONTACT' | 'HOME_VISIT' | 'SCHOOL_MEETING' | 'CONSELHO_TUTELAR' | 'PROTECTION_NETWORK'
  | 'NOTE' | 'RETURNED' | 'CLOSED';

export interface AttendanceCaseAction {
  id: string;
  kind: AttendanceActionKind;
  at: string; // ISO
  byId: string;
  byName: string;
  /** Telefone, mensagem, visita, ofício… */
  channel?: string;
  description: string;
}
