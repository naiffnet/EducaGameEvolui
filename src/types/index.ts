export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN' | 'MAINTENANCE' | 'GUARDIAN' | 'COORDINATOR' | 'DIRECTOR';

// ─── Blueprint Fase 2 & 3 Domain Types ────────────────────────────────────────

export interface SkillNode {
  id: string;
  className: RpgClass;
  title: string;
  description: string;
  requiredLevel: number;
  iconName: string;
  category: 'PASSIVE' | 'ACTIVE' | 'ULTIMATE';
  effect: string;
}

export type ItemRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export interface InventoryItem {
  id: string;
  name: string;
  category: 'avatar' | 'title' | 'badge' | 'xp_boost';
  description: string;
  cost: number;
  iconName: string;
  rarity: ItemRarity;
  value?: string; // ex: avatar symbol or title text
}

export interface UserInventory {
  coins: number;
  ownedItemIds: string[];
  equippedTitle?: string;
  equippedAvatar?: string;
  unlockedSkillIds: string[];
}

export interface BossFight {
  id: string;
  schoolClass: string;
  courseId: string;
  courseName: string;
  title: string;
  bossName: string;
  description: string;
  maxHp: number;
  currentHp: number;
  rewardXp: number;
  rewardCoins: number;
  status: 'ACTIVE' | 'VICTORIOUS';
  avatarSymbol: string;
  createdAt: string;
}

/** Relacionamento entre um Responsável (GUARDIAN) e um Estudante */
export interface GuardianLink {
  id: string;
  guardianUserId: string;
  studentUserId: string;
  relationship: string; // ex: "Pai", "Mãe", "Tutor Legal", "Outro"
  createdAt: string; // ISO datetime
  /** Consentimento do responsável para o tratamento dos dados do aluno (LGPD, art. 14 §1º) */
  privacyConsentAt?: string;
}

export type InvoiceStatus = 'PENDING' | 'PAID' | 'OVERDUE';

/** Cobrança/Mensalidade financeira (Entrega F) */
export interface Invoice {
  id: string;
  studentId: string;
  description: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: InvoiceStatus;
  paidAt?: string; // ISO datetime
  createdAt: string; // ISO datetime
}

export type AnnouncementAudience = 'SCHOOL' | { schoolClass: string };

/** Aviso do Mural de Comunicação (Entrega G) */
export interface Announcement {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  audience: AnnouncementAudience;
  createdAt: string; // ISO datetime
}

/** Mensagem Direta entre Responsável e Instrutor (Entrega G) */
export interface DirectMessage {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  studentId?: string; // opcional: ID do estudante sobre o qual é a dúvida
  body: string;
  createdAt: string; // ISO datetime
  readAt?: string; // ISO datetime
}

export interface TeacherNote {
  id: string;
  teacherName: string;
  text: string;
  date: string;
}

export type RpgClass =
  | 'MAGE'
  | 'WARRIOR'
  | 'RANGER'
  | 'NECROMANCER'
  | 'QUEEN'
  | 'SCHOLAR'
  | 'SMITH'
  | 'PYROMANCER'
  | 'PIRATE'
  | 'JESTER'
  | 'CHAMPION';

export type RpgGender = 'MALE' | 'FEMALE';

export const RPG_CLASS_GENDER_NAMES: Record<RpgClass, Record<RpgGender, string>> = {
  MAGE: { MALE: 'Mago', FEMALE: 'Maga' },
  WARRIOR: { MALE: 'Atleta', FEMALE: 'Atleta' },
  RANGER: { MALE: 'Guarda-Florestal', FEMALE: 'Guarda-Florestal' },
  NECROMANCER: { MALE: 'Mago das Estrelas', FEMALE: 'Maga das Estrelas' },
  QUEEN: { MALE: 'Rei', FEMALE: 'Rainha' },
  SCHOLAR: { MALE: 'Erudito', FEMALE: 'Erudita' },
  SMITH: { MALE: 'Ferreiro', FEMALE: 'Ferreira' },
  PYROMANCER: { MALE: 'Mago das Chamas', FEMALE: 'Maga das Chamas' },
  PIRATE: { MALE: 'Navegador', FEMALE: 'Navegadora' },
  JESTER: { MALE: 'Bufão', FEMALE: 'Ilusionista' },
  CHAMPION: { MALE: 'Campeão', FEMALE: 'Campeã' },
};

export const RPG_CLASS_NAMES: Record<RpgClass, string> = {
  MAGE: 'Mago',
  WARRIOR: 'Atleta',
  RANGER: 'Guarda-Florestal',
  NECROMANCER: 'Mago das Estrelas',
  QUEEN: 'Rainha',
  SCHOLAR: 'Erudito',
  SMITH: 'Ferreiro',
  PYROMANCER: 'Mago das Chamas',
  PIRATE: 'Navegador',
  JESTER: 'Bufão',
  CHAMPION: 'Campeão',
};

export function getRpgClassName(rpgClass: RpgClass | null | undefined, gender: RpgGender = 'MALE'): string {
  if (!rpgClass) return 'Sem Classe';
  const names = RPG_CLASS_GENDER_NAMES[rpgClass];
  if (names && names[gender]) return names[gender];
  return RPG_CLASS_NAMES[rpgClass] || rpgClass;
}

export const RARITY_LABELS: Record<ItemRarity, string> = {
  COMMON: 'Comum',
  RARE: 'Raro',
  EPIC: 'Épico',
  LEGENDARY: 'Lendário',
};

export const MILESTONE_TYPE_LABELS: Record<'PERSONAL' | 'HERO', string> = {
  PERSONAL: 'Marco Pessoal',
  HERO: 'Marco de Herói',
};

export const MISSION_TYPE_LABELS: Record<MissionType, string> = {
  COMMON: 'Missão Comum',
  REQUESTED: 'Missão Requisitada',
  BLITZ: 'Missão Blitz',
  CHALLENGE: 'Desafio Prático',
  PROJECT: 'Projeto de Curso',
  QUIZ: 'Quiz / Questionário',
  BOSS_FIGHT: 'Boss Fight (Chefão)',
};

export const SKILL_CATEGORY_LABELS: Record<'PASSIVE' | 'ACTIVE' | 'ULTIMATE', string> = {
  PASSIVE: 'Passiva',
  ACTIVE: 'Ativa',
  ULTIMATE: 'Suprema',
};

// ─── Evolution Domain ────────────────────────────────────────────────────────

/** A milestone (marco) is an achievement that contributes to leveling up */
export interface Milestone {
  id: string;
  type: 'PERSONAL' | 'HERO';
  title: string;
  description: string;
  source: 'lesson_completed' | 'exercise_passed' | 'high_grade' | 'project_done' | 'streak_milestone' | 'course_completed' | 'badge_earned' | 'teacher_feedback' | 'attendance_confirmed' | 'mission_completed' | 'skill_mastered' | 'personal_best';
  achievedAt: string; // ISO date
  relatedEntityId?: string;
}

/** Tracks daily activity and streak data */
export interface DailyProgress {
  lastActivityDate: string; // ISO date of last activity
  currentStreak: number; // consecutive days with activity
  longestStreak: number;
  xpGainedToday: number;
  dailyTasksCompleted: string[]; // list of task IDs done today
  lastDailyReset: string; // ISO date of last reset
}

/** An activity suggested for the current day that grants extra XP when completed */
export interface DailyTask {
  id: string;
  label: string;
  xp: number;
  activity: 'lesson_watched' | 'lesson_completed' | 'exercise_passed' | 'daily_login';
}

export interface RpgCharacter {
  selectedClass: RpgClass | null;
  gender?: RpgGender;
  level: number;
  xp: number;
  avatarStyle?: 'EPIC_ADULT' | 'JUNIOR';
  unlockedSkills: string[];
  stats: {
    strength: number;
    intelligence: number;
    dexterity: number;
  };
  // Evolution system fields
  milestones: Milestone[];
  dailyProgress: DailyProgress;
  /** Especialização de herói escolhida (ver engine/HeroCatalog.ts). Sem ela, deriva da classe. */
  heroSpecId?: string;
  /** Aparência do sprite em pixel art: índices das paletas de pele e cabelo */
  appearance?: { skinTone: number; hairColor: number };
  /**
   * XP do ano letivo em curso (engine/HeroJourney.ts): o que veio de habilidades e o que veio
   * do resto (frequência, missões, aulas). O resto tem teto anual; recomeça a cada ano letivo.
   */
  campaign?: { schoolYear: SchoolYear; year: number; skillXp: number; otherXp: number };
}

export interface User {
  id: string;
  name: string;
  email: string;
  /** Nome de usuário para entrar no lugar do e-mail (ex: a conta master) */
  username?: string;
  role: UserRole;
  /**
   * Conta master do fornecedor: administração com todos os poderes (inclusive módulos e
   * manutenção), invisível e intocável para as outras contas. Ver AccessRules.
   */
  isMaster?: boolean;
  enrolledCourses: string[];
  completedLessons: string[];
  unlockedBadges: string[];
  teacherNotes: TeacherNote[];
  rpgCharacter?: RpgCharacter;
  /** Turma administrativa do estudante (ex: "9º Ano A") — agrupamento leve, não uma entidade própria. Ver PLANO_IMPLEMENTACAO.md */
  schoolClass?: string;
  /** Cadastro Estendido (Entrega A) — todos opcionais para não quebrar usuários existentes */
  registrationId?: string; // matrícula
  birthDate?: string; // YYYY-MM-DD
  phoneNumber?: string;
  guardianName?: string;
  guardianPhone?: string;
  /** Entrega I — Autenticação com Senha Real. Nunca a senha em texto puro, ver engine/AuthUtils.ts */
  passwordHash?: string;
  /** Endereço da família (busca ativa: cartilha CNMP "Todos na Escola", p. 55 e 69) */
  address?: string;
  /** Outros contatos além do responsável: familiares, vizinhos, empregador (CNMP, p. 69) */
  emergencyContacts?: EmergencyContact[];
  /** Situação da matrícula no ano letivo. Ausente = ativa. */
  enrollmentStatus?: EnrollmentStatus;
  /** Último ano letivo em que esteve matriculado, quando saiu da escola na rematrícula */
  leftAfterSchoolYear?: number;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

/** ACTIVE: cursando · TRANSFERRED: transferido · DROPPED_OUT: deixou de frequentar no ano (abandono) */
export type EnrollmentStatus = 'ACTIVE' | 'TRANSFERRED' | 'DROPPED_OUT' | 'NOT_RE_ENROLLED' | 'COMPLETED';

/** Rematrícula de cada aluno para o ano seguinte, registrada no encerramento do ano letivo */
export type ReEnrollmentStatus = 'PENDING' | 'RE_ENROLLED' | 'NOT_RE_ENROLLED' | 'TRANSFERRED_OUT' | 'COMPLETED';

export interface YearClosingRow {
  studentId: string;
  studentName: string;
  schoolClass?: string;
  /** Situação final no ano encerrado */
  result: import('../engine/AcademicResult').StudentYearStatus;
  reEnrollment: ReEnrollmentStatus;
  /** Turma no ano seguinte */
  nextClass?: string;
  note?: string;
  updatedAt?: string;
  updatedByName?: string;
}

/** Fotografia do resultado final de cada aluno, tirada ao encerrar o ano letivo */
export interface YearClosing {
  year: number;
  closedAt: string;
  closedById: string;
  closedByName: string;
  rows: YearClosingRow[];
  /** Quando o ano seguinte foi aberto (turmas atualizadas) */
  nextYearStartedAt?: string;
}

// ─── Turma & Chamada Domain ───────────────────────────────────────────────────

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

// ─── Busca Ativa: acompanhamento de infrequência ─────────────────────────────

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

// ─── Academic Record Domain ───────────────────────────────────────────────────

/** Grade/concept entry for a student in a specific course */
export interface GradeEntry {
  id: string;
  courseId: string;
  courseName: string;
  grade: number; // 0–10
  concept: 'Excelente' | 'Ótimo' | 'Bom' | 'Regular' | 'Insuficiente';
  instructorName: string;
  date: string; // ISO string
  observations?: string;
  /** Bimestre (1–4). Lançamentos antigos sem bimestre contam como 1º. */
  term?: SchoolTerm;
  /** RECUPERACAO: nota de recuperação final, que substitui a média se for maior */
  kind?: 'REGULAR' | 'RECUPERACAO';
}

export type SchoolTerm = 1 | 2 | 3 | 4;

/** Historical enrollment record for a student */
export interface EnrollmentEntry {
  id: string;
  courseId: string;
  courseName: string;
  enrolledAt: string; // ISO string
  completedAt?: string; // ISO string
  status: 'active' | 'completed' | 'dropped';
  progressPercent: number; // 0–100 snapshot
}

/** Full academic record aggregate for a student — loaded on demand, not embedded in User */
export interface AcademicRecord {
  userId: string;
  grades: GradeEntry[];
  enrollmentHistory: EnrollmentEntry[];
  generalObservations: string;
  updatedAt: string;
}

// ─── Course / Lesson Domain ───────────────────────────────────────────────────

export interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'text' | 'exercise';
  duration: string;
  content: string;
  videoUrl?: string;
  problemContent?: string;
  solutionContent?: string;
  explainerContent?: string;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  instructorName: string;
  category: string;
  difficulty: 'Iniciante' | 'Intermediário' | 'Avançado';
  image: string;
  modules: Module[];
}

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
  /** Ano letivo em curso (padrão: o ano do calendário) */
  schoolYear?: number;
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

export interface ExtendedActivity {
  id: string;
  title: string;
  /** Área ou componente com que a atividade se integra */
  area: string;
  weeklyHours: number;
}

// ─── Escuta das famílias (Res. CNE/CEB nº 7/2025, art. 10, VIII e art. 26) ───

export interface FamilySurvey {
  id: string;
  title: string;
  description?: string;
  questions: FamilySurveyQuestion[];
  createdAt: string;
  createdByName: string;
  open: boolean;
}

export interface FamilySurveyQuestion {
  id: string;
  text: string;
  /** SCALE: 1 a 5 · TEXT: resposta aberta */
  type: 'SCALE' | 'TEXT';
}

export interface FamilySurveyResponse {
  id: string;
  surveyId: string;
  guardianId: string;
  answers: Record<string, number | string>;
  answeredAt: string;
}

// ─── Missões Domain ───────────────────────────────────────────────────────────

export type MissionType = 'COMMON' | 'REQUESTED' | 'BLITZ' | 'CHALLENGE' | 'PROJECT' | 'QUIZ' | 'BOSS_FIGHT';

/** Uma atividade pedagógica/desafio criado por um Instrutor, com controle completo de atributos e recompensas */
export interface Mission {
  id: string;
  courseId: string;
  instructorId: string;
  instructorName: string;
  title: string;
  description: string;
  type: MissionType;
  category?: string; // e.g. "Lógica", "Código", "Prática", "Teoria"
  xpReward: number;
  coinsReward?: number; // Recompensa em moedas virtuais para a loja
  statBonus?: {
    strength?: number;
    intelligence?: number;
    dexterity?: number;
  };
  minLevel?: number; // Nível mínimo do herói exigido
  requiredClass?: RpgClass; // Restrição de classe específica (opcional)
  /** Habilidade por matéria que esta missão avalia: ao aprovar, o professor dá a nota da habilidade */
  skillId?: string;
  milestoneType: 'PERSONAL' | 'HERO';
  requiresValidation: boolean;
  targetStudentIds?: string[];
  schoolClass?: string; // Turma administrativa alvo (ex: "9º Ano A")
  availableFrom: string; // ISO date
  dueAt: string; // ISO date
  relatedLessonId?: string;
  submissionFormat?: 'TEXT' | 'LINK' | 'FILE';
  createdAt: string; // ISO datetime
  closedEarly?: boolean;
  active?: boolean;
}

/** Registro de que um estudante entregou/cumpriu uma Missão */
export interface MissionSubmission {
  id: string;
  missionId: string;
  missionTitle?: string;
  studentId: string;
  studentName?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  evidenceText?: string;
  evidenceLink?: string;
  submittedAt: string; // ISO datetime
  reviewedAt?: string; // ISO datetime
  reviewedByInstructorId?: string;
  reviewedByInstructorName?: string;
  reviewNote?: string;
  xpAwarded?: number;
  coinsAwarded?: number;
}

// ─── Central de Atendimento & Ouvidoria Escolar ────────────────────────────

export interface StudentAppointment {
  id: string;
  studentId: string;
  studentName: string;
  targetStaffId: string;
  targetStaffName: string;
  targetStaffRole: 'INSTRUCTOR' | 'COORDINATOR' | 'DIRECTOR' | 'COUNSELOR';
  mode: 'PRESENTIAL' | 'VIRTUAL';
  category: 'ACADEMIC_DOUBT' | 'PEDAGOGICAL_SUPPORT' | 'EMOTIONAL_SUPPORT' | 'COMPLAINT_SUGGESTION';
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:30"
  subject: string;
  notes?: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  meetingLink?: string;
  createdAt: string;
}

export interface SchoolReport {
  id: string;
  protocolNumber: string;
  isAnonymous: boolean;
  reporterStudentId?: string;
  reporterStudentName?: string;
  category: 'BULLYING' | 'CYBERBULLYING' | 'AGGRESSION' | 'DISCRIMINATION' | 'VANDALISM' | 'OTHER';
  urgency: 'NORMAL' | 'HIGH' | 'URGENT';
  location: string;
  incidentDate: string;
  description: string;
  involvedPeople?: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'ACTION_TAKEN' | 'ARCHIVED';
  resolutionNotes?: string;
  createdAt: string;
}

// ─── Habilidades por Matéria (Disciplina × Ano Escolar) ────────────────────────

/** Etapa da Educação Básica */
export type SchoolStage = 'FUNDAMENTAL_I' | 'FUNDAMENTAL_II' | 'MEDIO';

/** Ano escolar: EF1–EF9 (Ensino Fundamental) e EM1–EM3 (Ensino Médio) */
export type SchoolYear =
  | 'EF1' | 'EF2' | 'EF3' | 'EF4' | 'EF5'
  | 'EF6' | 'EF7' | 'EF8' | 'EF9'
  | 'EM1' | 'EM2' | 'EM3';

/** Componente curricular (disciplina) */
export type Subject =
  | 'PORTUGUES' | 'MATEMATICA' | 'CIENCIAS' | 'HISTORIA' | 'GEOGRAFIA'
  | 'ARTE' | 'EDUCACAO_FISICA' | 'INGLES'
  | 'FISICA' | 'QUIMICA' | 'BIOLOGIA' | 'FILOSOFIA' | 'SOCIOLOGIA'
  | 'ENSINO_RELIGIOSO';

/** Atributo do personagem RPG fortalecido por uma disciplina */
export type RpgAttribute = 'strength' | 'intelligence' | 'dexterity';

/**
 * Uma habilidade de aprendizagem de uma disciplina num ano escolar. O aluno a domina quando
 * um professor registra uma avaliação com nota igual ou acima de `masteryThreshold`.
 * `bnccCode` é opcional: a escola pode preencher o código oficial da BNCC correspondente.
 */
export interface SubjectSkill {
  id: string;
  subject: Subject;
  schoolYear: SchoolYear;
  title: string;
  description: string;
  /** Habilidades que precisam estar dominadas antes desta ficar disponível */
  prerequisiteIds: string[];
  /** Nota mínima (0–10) para considerar a habilidade dominada */
  masteryThreshold: number;
  xpReward: number;
  /** Código oficial da BNCC (ex: EF04MA10, EM13MAT101). Ver engine/Bncc.ts */
  bnccCode?: string;
  /** Competências gerais da BNCC (1 a 10) que a habilidade mobiliza */
  competencies?: number[];
  /** As competências foram sugeridas automaticamente (engine/BnccLibrary.ts) e ainda não conferidas */
  competenciesSuggested?: boolean;
}

/**
 * DIAGNOSTIC: sondagem do que o aluno já sabe, sem recompensa nem efeito no domínio.
 * FORMATIVE: acompanhamento ao longo do processo (padrão). SUMMATIVE: fechamento de etapa.
 */
export type AssessmentKind = 'DIAGNOSTIC' | 'FORMATIVE' | 'SUMMATIVE';

/** Registro de uma avaliação de habilidade feita pelo professor (o histórico nunca é apagado) */
export interface SkillAssessment {
  id: string;
  studentId: string;
  skillId: string;
  score: number; // 0–10
  note?: string;
  assessedById: string;
  assessedByName: string;
  assessedAt: string; // ISO datetime
  /** Ausente = FORMATIVE */
  kind?: AssessmentKind;
}

/** Situação de uma habilidade para um aluno, derivada das avaliações */
export type SkillMasteryStatus = 'LOCKED' | 'AVAILABLE' | 'IN_PROGRESS' | 'MASTERED';
