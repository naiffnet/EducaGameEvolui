import type { RpgCharacter, RpgGender } from './hero';

export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN' | 'MAINTENANCE' | 'GUARDIAN' | 'COORDINATOR' | 'DIRECTOR';

/** Figura do professor no reino da escola (engine/MasterCatalog.ts). É só imagem: não tem nível, XP nem poder extra */
export interface MasterAvatar {
  orderId: string;
  gender: RpgGender;
  appearance: { skinTone: number; hairColor: number };
}

export interface TeacherNote {
  id: string;
  teacherName: string;
  text: string;
  date: string;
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
  /** Só para professores: como aparecem para os alunos */
  masterAvatar?: MasterAvatar;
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
