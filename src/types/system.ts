import type { LeaderTerm } from './classLife';
import type { UserRole } from './users';

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  status: 'success' | 'warning' | 'error';
}

export interface SystemConfig {
  maintenanceMode: boolean;
  allowStudentRegistration: boolean;
  systemVersion: string;
  /** Nome da Instituição de Ensino Contratante (White-label Branding) */
  schoolName?: string;
  /** URL/Ícone da Logomarca da Escola Contratante */
  schoolLogoUrl?: string;
  /** Módulos contratados pelo cliente (ver config/modules.ts). Ausente = todos ligados. */
  enabledModules?: import('../config/modules').ModuleId[];
  /** Pacote de módulos aplicado por último (informativo) */
  modulePresetId?: string;
  /** Município/UF que aparece nos relatórios impressos */
  schoolCity?: string;
  /** Código INEP da escola (Censo Escolar) */
  inepCode?: string;
  /** Regras de alerta de infrequência definidas pela rede de ensino */
  attendancePolicy?: AttendancePolicy;
  /** Regras de aprovação */
  gradingPolicy?: GradingPolicy;
  /** Jornada de cada turma (turno, horas e atividades da jornada ampliada) */
  classSchedules?: ClassSchedule[];
  /** Meta de estudo dos alunos, escolhida pela gestão. Ausente = semanal, 3 dias */
  studyGoal?: StudyGoal;
  /** Trocas de ferramentas de estudo entre colegas. Ausente = desligadas */
  toolTradesEnabled?: boolean;
  /** Mandato de líder e vice-líder de turma. Ausente = ano letivo */
  leaderTerm?: LeaderTerm;
  /** Ano letivo em curso (padrão: o ano do calendário) */
  schoolYear?: number;
}

export type StudyGoalMode = 'DAILY' | 'WEEKLY' | 'BOTH';

export interface StudyGoal {
  mode: StudyGoalMode;
  /** Dias de estudo que cumprem a meta semanal (2 a 5) */
  weeklyDays: number;
}

export interface AttendancePolicy {
  /** Faltas seguidas sem justificativa que abrem alerta */
  consecutiveAbsences: number;
  /** Faltas sem justificativa dentro da janela que abrem alerta */
  absencesInWindow: number;
  windowDays: number;
  /** Frequência mínima (%) — LDB, art. 24, VI: 75% */
  minAttendanceRate: number;
}

export interface GradingPolicy {
  /** Média mínima para aprovação no componente */
  passingGrade: number;
  /** Bimestres no ano letivo */
  termsPerYear: 2 | 3 | 4;
}

export type ClassShift = 'MANHA' | 'TARDE' | 'NOITE' | 'INTEGRAL';

/** Jornada de uma turma. Tempo integral: no mínimo 7h diárias ou 35h semanais (Res. CNE/CEB nº 7/2025). */
export interface ClassSchedule {
  schoolClass: string;
  shift: ClassShift;
  dailyHours: number;
  daysPerWeek: number;
  /** Oficinas, projetos e atividades da jornada ampliada, integradas ao currículo */
  activities: ExtendedActivity[];
}

interface ExtendedActivity {
  id: string;
  title: string;
  /** Área ou componente com que a atividade se integra */
  area: string;
  weeklyHours: number;
}
