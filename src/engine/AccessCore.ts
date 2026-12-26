import type { ElectionBallot, ToolTrade, User, UserRole } from '../types';
import { sameJson } from './SyncMerge';

/** Peças comuns das regras de acesso (AccessRules.ts e GameAccessRules.ts) */

export interface Viewer {
  id: string;
  role: UserRole;
  /** Conta master do fornecedor: pode tudo, inclusive o que é do perfil Manutenção */
  master?: boolean;
}

/** Quem está vendo, a partir da conta (o poder de master vem só da conta guardada, nunca do navegador) */
export const viewerOf = (u: Pick<User, 'id' | 'role' | 'isMaster'>): Viewer => ({ id: u.id, role: u.role, master: u.isMaster === true });

export interface AccessContext {
  /** Alunos ligados ao responsável que está vendo (vazio para os outros perfis) */
  linkedStudentIds: ReadonlySet<string>;
  /** Missão sem validação do professor: o próprio aluno a marca como feita */
  isSelfChecked?: (missionId: string) => boolean;
  /** Estas pessoas formam, juntas, uma guilda cadastrada */
  isGuild?: (memberIds: string[]) => boolean;
  /** A vida do chefão, calculada pelo servidor, chegou a zero */
  isBossDefeated?: (bossId: string) => boolean;
  /** Moedas que este aluno recebe pelo chefão: zero se não é da turma dele ou não foi vencido */
  bossPrize?: (bossId: string, studentId: string) => number;
  /** O pedido de troca segue as regras (engine/ToolTrades.ts) */
  isFairProposal?: (trade: ToolTrade) => boolean;
  /** Turma do aluno */
  classOf?: (studentId: string) => string | undefined;
  /** O voto vale (engine/ClassElection.ts) */
  canVote?: (ballot: ElectionBallot) => boolean;
}

/** allow = aplica; deny = recusa a gravação inteira; ignore = descarta só esta mudança */
export type Decision = 'allow' | 'deny' | 'ignore';

export interface CollectionRule<T = unknown> {
  key: string;
  /** Coleção de um objeto só (configuração) */
  singleton?: boolean;
  /** Guardada como objeto { id: valor } em vez de lista; a regra recebe { id, value } */
  keyed?: boolean;
  idOf: (item: T) => string;
  /** Item como a pessoa pode vê-lo (com campos ocultos removidos) ou null se não pode ver */
  read: (item: T, viewer: Viewer, ctx: AccessContext) => T | null;
  /** before ausente = criação; after ausente = exclusão */
  write: (before: T | undefined, after: T | undefined, viewer: Viewer, ctx: AccessContext) => Decision;
}

const MANAGER_ROLES: readonly UserRole[] = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];
const STAFF_ROLES: readonly UserRole[] = [...MANAGER_ROLES, 'INSTRUCTOR'];
export const isManager = (v: Viewer) => MANAGER_ROLES.includes(v.role);
export const isStaff = (v: Viewer) => STAFF_ROLES.includes(v.role);

/** Pode ver os dados escolares deste aluno: equipe pedagógica, o próprio aluno e seus responsáveis */
export const seesStudent = (studentId: string, v: Viewer, ctx: AccessContext) =>
  isStaff(v) || v.id === studentId || (v.role === 'GUARDIAN' && ctx.linkedStudentIds.has(studentId));

/** Campos que mudaram entre duas versões do item */
export function changedFields(before: object, after: object): string[] {
  const a = before as Record<string, unknown>;
  const b = after as Record<string, unknown>;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].filter(k => !sameJson(a[k], b[k]));
}

export const onlyChanged = (before: object, after: object, allowed: readonly string[]) =>
  changedFields(before, after).every(f => allowed.includes(f));
