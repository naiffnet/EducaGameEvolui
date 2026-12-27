import type { DataStore } from './dataStore.ts';
import type { User } from '../src/types/index.ts';
import {
  INITIAL_ANNOUNCEMENTS, INITIAL_ATTENDANCE, INITIAL_AUDIT_LOGS, INITIAL_BOSS_FIGHTS, INITIAL_CONFIG, INITIAL_COURSES, INITIAL_DIRECT_MESSAGES,
  INITIAL_GUARDIAN_LINKS, INITIAL_INVOICES, INITIAL_MISSIONS, INITIAL_SCHOOL_REPORTS, INITIAL_SEASONS, INITIAL_STUDENT_APPOINTMENTS, INITIAL_TRAINING_QUESTIONS, INITIAL_USERS, MASTER_USER,
} from '../src/db/seedData.ts';
import { INITIAL_SKILL_ASSESSMENTS } from '../src/db/subjectSkillsSeed.ts';

/**
 * Dados de demonstração para um servidor novo (SEED_DEMO=1). Numa escola de verdade, comece sem
 * eles e cadastre a primeira conta de administração com ADMIN_EMAIL e ADMIN_PASSWORD.
 */
export function seedDemo(store: DataStore) {
  store.transaction(() => {
    const users: User[] = INITIAL_USERS.map(u => ({ ...u }));
    for (const u of users) {
      if (u.passwordHash) store.setPassword(u.id, u.passwordHash);
      delete u.passwordHash;
    }
    store.set('lms_users', users);
    store.set('lms_guardian_links', INITIAL_GUARDIAN_LINKS);
    store.set('lms_academic_records', []);
    store.set('lms_attendance', INITIAL_ATTENDANCE);
    store.set('lms_skill_assessments', INITIAL_SKILL_ASSESSMENTS);
    store.set('lms_direct_messages', INITIAL_DIRECT_MESSAGES);
    store.set('lms_missions', INITIAL_MISSIONS);
    store.set('lms_training_questions', INITIAL_TRAINING_QUESTIONS);
    store.set('lms_seasons', INITIAL_SEASONS);
    store.set('lms_boss_fights', INITIAL_BOSS_FIGHTS);
    store.set('lms_courses', INITIAL_COURSES);
    store.set('lms_announcements', INITIAL_ANNOUNCEMENTS);
    store.set('lms_invoices', INITIAL_INVOICES);
    store.set('lms_student_appointments', INITIAL_STUDENT_APPOINTMENTS);
    store.set('lms_school_reports', INITIAL_SCHOOL_REPORTS);
    store.set('lms_config', INITIAL_CONFIG);
    store.set('lms_audit_logs', INITIAL_AUDIT_LOGS);
  });
}

/**
 * Garante a conta master do fornecedor em todo banco (novo ou antigo). Não mexe nela se já
 * existir: a senha trocada pela própria master continua valendo.
 */
export function ensureMaster(store: DataStore): boolean {
  const users = store.get<User[]>('lms_users') ?? [];
  if (users.some(u => u.id === MASTER_USER.id)) return false;
  const { passwordHash, ...master } = MASTER_USER;
  store.transaction(() => {
    store.set('lms_users', [...users, master]);
    if (passwordHash) store.setPassword(master.id, passwordHash);
  });
  return true;
}

/** Servidor vazio de produção: cria só a conta de administração inicial */
export function seedAdmin(store: DataStore, email: string, clientHash: string, name = 'Administração') {
  const admin: User = {
    id: 'user-admin-inicial', name, email: email.trim().toLowerCase(), role: 'ADMIN',
    enrolledCourses: [], completedLessons: [], unlockedBadges: [], teacherNotes: [],
  };
  store.transaction(() => {
    store.set('lms_users', [admin]);
    store.set('lms_config', INITIAL_CONFIG);
    store.set('lms_audit_logs', []);
    store.setPassword(admin.id, clientHash);
  });
}
