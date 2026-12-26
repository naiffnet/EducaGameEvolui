import type { RpgClass } from './hero';

export interface BossFight {
  id: string;
  schoolClass: string;
  courseId: string;
  courseName: string;
  title: string;
  bossName: string;
  description: string;
  maxHp: number;
  /** Vida em `hpSince`; a atual desconta o que a turma aprendeu depois (engine/BossFightEngine.ts) */
  currentHp: number;
  /** Desde quando a aprendizagem da turma causa dano. Ausente = createdAt */
  hpSince?: string;
  rewardXp: number;
  rewardCoins: number;
  status: 'ACTIVE' | 'VICTORIOUS';
  avatarSymbol: string;
  createdAt: string;
}

export const MISSION_TYPE_LABELS: Record<MissionType, string> = {
  COMMON: 'Missão Comum',
  REQUESTED: 'Missão Requisitada',
  BLITZ: 'Missão Blitz',
  CHALLENGE: 'Desafio Prático',
  PROJECT: 'Projeto de Curso',
  QUIZ: 'Quiz / Questionário',
  BOSS_FIGHT: 'Boss Fight (Chefão)',
};

/** Jeitos de mostrar o que aprendeu: a mesma habilidade, à escolha do aluno. Todos funcionam sem celular */
export type MissionPath = 'TEXT' | 'TALK' | 'BUILD';

export const MISSION_PATHS: Record<MissionPath, { label: string; hint: string; emoji: string }> = {
  TEXT: { label: 'Escrever', hint: 'um texto, um resumo ou a resolução passo a passo', emoji: '✍️' },
  TALK: { label: 'Apresentar', hint: 'explicar em voz alta para o professor ou para a turma', emoji: '🗣️' },
  BUILD: { label: 'Construir', hint: 'um cartaz, uma maquete, um desenho ou um experimento', emoji: '🛠️' },
};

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
  createdAt: string; // ISO datetime
  closedEarly?: boolean;
  /** Caminhos que o aluno pode escolher; ausente = entrega livre */
  paths?: MissionPath[];
  /** Missão de guilda: uma entrega vale para o grupo todo. Não dá nota de habilidade, que é individual */
  guild?: boolean;
  /** Missão de Resgate: nova chance de aprender uma habilidade ainda não dominada */
  rescue?: boolean;
  active?: boolean;
}

/** Registro de que um estudante entregou/cumpriu uma Missão */
export interface MissionSubmission {
  id: string;
  missionId: string;
  missionTitle?: string;
  studentId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  evidenceText?: string;
  /** Entrega em comum: todos os que fizeram a missão, inclusive quem enviou */
  guildMemberIds?: string[];
  /** Caminho que o aluno escolheu */
  path?: MissionPath;
  submittedAt: string; // ISO datetime
  reviewedAt?: string; // ISO datetime
  reviewedByInstructorId?: string;
  reviewedByInstructorName?: string;
  reviewNote?: string;
  xpAwarded?: number;
  coinsAwarded?: number;
}
