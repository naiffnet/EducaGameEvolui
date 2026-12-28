import { store } from './serverSync';

/** Chave de cada coleção no navegador e no servidor. Não renomear: há dados salvos com elas. */
export const KEYS = {
  USERS: 'lms_users',
  COURSES: 'lms_courses',
  LOGS: 'lms_audit_logs',
  CONFIG: 'lms_config',
  CURRENT_USER_ID: 'lms_current_user_id',
  ACADEMIC_RECORDS: 'lms_academic_records',
  ATTENDANCE: 'lms_attendance',
  MISSIONS: 'lms_missions',
  MISSION_SUBMISSIONS: 'lms_mission_submissions',
  GUARDIAN_LINKS: 'lms_guardian_links',
  INVOICES: 'lms_invoices',
  FINANCE_ENTRIES: 'lms_finance_entries',
  ANNOUNCEMENTS: 'lms_announcements',
  DIRECT_MESSAGES: 'lms_direct_messages',
  USER_INVENTORIES: 'lms_user_inventories',
  BOSS_FIGHTS: 'lms_boss_fights',
  STUDENT_APPOINTMENTS: 'lms_student_appointments',
  SCHOOL_REPORTS: 'lms_school_reports',
  SUBJECT_SKILLS: 'lms_subject_skills',
  SKILL_ASSESSMENTS: 'lms_skill_assessments',
  HERO_EVENTS: 'lms_hero_events',
  HERO_JOURNAL: 'lms_hero_journal',
  GUILDS: 'lms_guilds',
  SEASONS: 'lms_seasons',
  TOOL_TRADES: 'lms_tool_trades',
  CLASS_ELECTIONS: 'lms_class_elections',
  ELECTION_BALLOTS: 'lms_election_ballots',
  OBSERVATIONS: 'lms_master_observations',
  TRAINING_QUESTIONS: 'lms_training_questions',
  TRAINING_RECORDS: 'lms_training_records',
  ATTENDANCE_CASES: 'lms_attendance_cases',
  FAMILY_SURVEYS: 'lms_family_surveys',
  FAMILY_SURVEY_RESPONSES: 'lms_family_survey_responses',
  YEAR_CLOSINGS: 'lms_year_closings',
};

/**
 * Lê uma coleção. Dados ilegíveis geram erro de propósito: devolver uma lista vazia faria a próxima
 * gravação apagar tudo o que estava salvo.
 */
export function readJson<T>(key: string, fallback: T): T {
  const data = store.getItem(key);
  return data ? (JSON.parse(data) as T) : fallback;
}

/** Lê uma coleção que pode recomeçar do padrão quando os dados salvos estão ilegíveis. */
export function readJsonOr<T>(key: string, fallback: T): T {
  try {
    return readJson(key, fallback);
  } catch {
    return fallback;
  }
}

export const writeJson = (key: string, value: unknown) => store.setItem(key, JSON.stringify(value));
