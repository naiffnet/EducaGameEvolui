import type { Course, User, AuditLog, SystemConfig, AcademicRecord, GradeEntry, EnrollmentEntry, AttendanceRecord, Mission, MissionSubmission, GuardianLink, Invoice, Announcement, DirectMessage, SkillNode, InventoryItem, UserInventory, BossFight, StudentAppointment, SchoolReport } from '../types';
import { INITIAL_USERS, INITIAL_COURSES, INITIAL_AUDIT_LOGS, INITIAL_CONFIG, INITIAL_ATTENDANCE, INITIAL_MISSIONS, INITIAL_GUARDIAN_LINKS, INITIAL_INVOICES, INITIAL_ANNOUNCEMENTS, INITIAL_DIRECT_MESSAGES, INITIAL_SKILL_NODES, INITIAL_INVENTORY_ITEMS, INITIAL_BOSS_FIGHTS, INITIAL_STUDENT_APPOINTMENTS, INITIAL_SCHOOL_REPORTS } from './seedData';
import { resolveInvoicesStatus } from '../engine/FinancialEngine';
import { reviewSubmission, getActiveCommonMissionsFor, getWeeklyCompletionBonus } from '../engine/MissionEngine';
import { rewardSkillAssessment, getStudentAssessments, parseSchoolYear, type SkillRewardResult } from '../engine/SkillMasteryEngine';
import { INITIAL_SUBJECT_SKILLS, INITIAL_SKILL_ASSESSMENTS } from './subjectSkillsSeed';
import type { SubjectSkill, SkillAssessment, AssessmentKind, AttendanceCase, AttendanceCaseAction, FamilySurvey, FamilySurveyResponse, YearClosing, YearClosingRow } from '../types';
import { applyCaseAction } from '../engine/AttendanceRisk';
import { store, SERVER_MODE } from './serverSync';
import { SYNCED_KEYS } from '../engine/AccessRules';
import { appendHeroEvents, heroEventForLevelUp, heroEventForMission, heroEventsFromSkillReward, type HeroEvent } from '../engine/HeroEvents';

const KEYS = {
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
  ANNOUNCEMENTS: 'lms_announcements',
  DIRECT_MESSAGES: 'lms_direct_messages',
  SKILL_NODES: 'lms_skill_nodes',
  INVENTORY_ITEMS: 'lms_inventory_items',
  USER_INVENTORIES: 'lms_user_inventories',
  BOSS_FIGHTS: 'lms_boss_fights',
  STUDENT_APPOINTMENTS: 'lms_student_appointments',
  SCHOOL_REPORTS: 'lms_school_reports',
  SUBJECT_SKILLS: 'lms_subject_skills',
  SKILL_ASSESSMENTS: 'lms_skill_assessments',
  HERO_EVENTS: 'lms_hero_events',
  ATTENDANCE_CASES: 'lms_attendance_cases',
  FAMILY_SURVEYS: 'lms_family_surveys',
  FAMILY_SURVEY_RESPONSES: 'lms_family_survey_responses',
  YEAR_CLOSINGS: 'lms_year_closings',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const data = store.getItem(key);
    return data ? (JSON.parse(data) as T) : fallback;
  } catch {
    return fallback;
  }
}

const newId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

// Auto-initialize LocalStorage with Seed Data if empty
export const initializeDB = (forceReset = false) => {
  // No modo servidor, as coleções protegidas vêm do servidor (serverSync.pullAll), nunca da semente
  if (SERVER_MODE) {
    initializeLocalOnly(forceReset);
    return;
  }
  if (forceReset || !store.getItem(KEYS.USERS)) {
    store.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
  } else {
    // Backfill: garante que todos os usuários legados possuam passwordHash
    try {
      const stored: User[] = JSON.parse(store.getItem(KEYS.USERS) || '[]');
      let updated = false;
      const currentMap = new Map(stored.map(u => [u.id, u]));

      // Merge missing initial seed users (ex: user-guardian-paulo ou novas contas)
      for (const initUser of INITIAL_USERS) {
        if (!currentMap.has(initUser.id)) {
          stored.push(initUser);
          updated = true;
        }
      }

      // Contas antigas sem senha não recebem mais uma senha padrão conhecida: a secretaria
      // define a senha em Gestão de Usuários (ver AuthUtils.verifyPassword).

      if (updated) {
        store.setItem(KEYS.USERS, JSON.stringify(stored));
      }
    } catch {
      store.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
    }
  }
  if (forceReset || !store.getItem(KEYS.COURSES)) {
    store.setItem(KEYS.COURSES, JSON.stringify(INITIAL_COURSES));
  }
  if (forceReset || !store.getItem(KEYS.LOGS)) {
    store.setItem(KEYS.LOGS, JSON.stringify(INITIAL_AUDIT_LOGS));
  }
  if (forceReset || !store.getItem(KEYS.CONFIG)) {
    store.setItem(KEYS.CONFIG, JSON.stringify(INITIAL_CONFIG));
  }
  // Sem sessão salva, o app abre na tela de login (nunca entra direto numa conta)
  if (forceReset || !store.getItem(KEYS.ACADEMIC_RECORDS)) {
    store.setItem(KEYS.ACADEMIC_RECORDS, JSON.stringify([]));
  }
  if (forceReset || !store.getItem(KEYS.ATTENDANCE)) {
    store.setItem(KEYS.ATTENDANCE, JSON.stringify(INITIAL_ATTENDANCE));
  }
  if (forceReset || !store.getItem(KEYS.MISSIONS)) {
    store.setItem(KEYS.MISSIONS, JSON.stringify(INITIAL_MISSIONS));
  }
  if (forceReset || !store.getItem(KEYS.MISSION_SUBMISSIONS)) {
    store.setItem(KEYS.MISSION_SUBMISSIONS, JSON.stringify([]));
  }
  if (forceReset || !store.getItem(KEYS.GUARDIAN_LINKS)) {
    store.setItem(KEYS.GUARDIAN_LINKS, JSON.stringify(INITIAL_GUARDIAN_LINKS));
  }
  if (forceReset || !store.getItem(KEYS.INVOICES)) {
    store.setItem(KEYS.INVOICES, JSON.stringify(INITIAL_INVOICES));
  }
  if (forceReset || !store.getItem(KEYS.ANNOUNCEMENTS)) {
    store.setItem(KEYS.ANNOUNCEMENTS, JSON.stringify(INITIAL_ANNOUNCEMENTS));
  }
  if (forceReset || !store.getItem(KEYS.DIRECT_MESSAGES)) {
    store.setItem(KEYS.DIRECT_MESSAGES, JSON.stringify(INITIAL_DIRECT_MESSAGES));
  }
  if (forceReset || !store.getItem(KEYS.SKILL_NODES)) {
    store.setItem(KEYS.SKILL_NODES, JSON.stringify(INITIAL_SKILL_NODES));
  }
  if (forceReset || !store.getItem(KEYS.INVENTORY_ITEMS)) {
    store.setItem(KEYS.INVENTORY_ITEMS, JSON.stringify(INITIAL_INVENTORY_ITEMS));
  }
  if (forceReset || !store.getItem(KEYS.BOSS_FIGHTS)) {
    store.setItem(KEYS.BOSS_FIGHTS, JSON.stringify(INITIAL_BOSS_FIGHTS));
  }
  if (forceReset || !store.getItem(KEYS.STUDENT_APPOINTMENTS)) {
    store.setItem(KEYS.STUDENT_APPOINTMENTS, JSON.stringify(INITIAL_STUDENT_APPOINTMENTS));
  }
  if (forceReset || !store.getItem(KEYS.SCHOOL_REPORTS)) {
    store.setItem(KEYS.SCHOOL_REPORTS, JSON.stringify(INITIAL_SCHOOL_REPORTS));
  }
  if (forceReset) {
    // Sem chave salva, os getters usam o catálogo e as avaliações iniciais
    store.removeItem(KEYS.SUBJECT_SKILLS);
    store.removeItem(KEYS.SKILL_ASSESSMENTS);
  }
};

/** Semente só das coleções que ainda ficam no navegador (missões, loja, heróis…) */
function initializeLocalOnly(forceReset: boolean) {
  const seeds: [string, unknown][] = [
    [KEYS.COURSES, INITIAL_COURSES], [KEYS.MISSIONS, INITIAL_MISSIONS], [KEYS.MISSION_SUBMISSIONS, []],
    [KEYS.INVOICES, INITIAL_INVOICES], [KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS], [KEYS.SKILL_NODES, INITIAL_SKILL_NODES],
    [KEYS.INVENTORY_ITEMS, INITIAL_INVENTORY_ITEMS], [KEYS.BOSS_FIGHTS, INITIAL_BOSS_FIGHTS],
    [KEYS.STUDENT_APPOINTMENTS, INITIAL_STUDENT_APPOINTMENTS], [KEYS.SCHOOL_REPORTS, INITIAL_SCHOOL_REPORTS],
  ];
  for (const [key, value] of seeds) {
    if (SYNCED_KEYS.has(key)) continue;
    if (forceReset || !store.getItem(key)) store.setItem(key, JSON.stringify(value));
  }
}

// Run initialization immediately
initializeDB();

// ─── Core DB operations ───────────────────────────────────────────────────────
export const db = {
  // ── Users ──────────────────────────────────────────────────────────────────
  getUsers(): User[] {
    const data = store.getItem(KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },

  saveUsers(users: User[]) {
    store.setItem(KEYS.USERS, JSON.stringify(users));
  },

  updateUser(updatedUser: User) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
      this.saveUsers(users);
    }
  },

  addUser(user: User) {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
    // Initialize empty academic record
    this.initAcademicRecord(user.id);
  },

  /**
   * Exclui a conta e os dados pessoais ligados a ela (vínculos com responsáveis, mensagens,
   * inventário, animações, respostas de pesquisa). Frequência, notas e cobranças fazem parte da
   * escrituração escolar e financeira, que a escola precisa guardar por obrigação legal (LGPD,
   * art. 16, I), e ficam no histórico.
   */
  deleteUser(userId: string) {
    const users = this.getUsers().filter(u => u.id !== userId);
    this.saveUsers(users);
    const records = this.getAllAcademicRecords().filter(r => r.userId !== userId);
    store.setItem(KEYS.ACADEMIC_RECORDS, JSON.stringify(records));
    this.saveGuardianLinks(this.getGuardianLinks().filter(l => l.guardianUserId !== userId && l.studentUserId !== userId));
    this.saveDirectMessages(this.getDirectMessages().filter(m => m.fromUserId !== userId && m.toUserId !== userId));
    store.setItem(KEYS.HERO_EVENTS, JSON.stringify(this.getHeroEvents().filter(e => e.studentId !== userId)));
    store.setItem(KEYS.FAMILY_SURVEY_RESPONSES, JSON.stringify(this.getFamilySurveyResponses().filter(r => r.guardianId !== userId)));
    const inventories = readJson<Record<string, UserInventory>>(KEYS.USER_INVENTORIES, {});
    delete inventories[userId];
    store.setItem(KEYS.USER_INVENTORIES, JSON.stringify(inventories));
  },

  // ── Courses ────────────────────────────────────────────────────────────────
  getCourses(): Course[] {
    const data = store.getItem(KEYS.COURSES);
    return data ? JSON.parse(data) : [];
  },

  saveCourses(courses: Course[]) {
    store.setItem(KEYS.COURSES, JSON.stringify(courses));
  },

  addCourse(course: Course) {
    const courses = this.getCourses();
    courses.push(course);
    this.saveCourses(courses);
  },

  updateCourse(updatedCourse: Course) {
    const courses = this.getCourses();
    const index = courses.findIndex(c => c.id === updatedCourse.id);
    if (index !== -1) {
      courses[index] = updatedCourse;
      this.saveCourses(courses);
    }
  },

  // ── Logs ───────────────────────────────────────────────────────────────────
  getLogs(): AuditLog[] {
    const data = store.getItem(KEYS.LOGS);
    const logs: AuditLog[] = data ? JSON.parse(data) : [];
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  addLog(userId: string, userName: string, role: string, action: string, details: string, status: 'success' | 'warning' | 'error' = 'success') {
    const logs = this.getLogs();
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      userId,
      userName,
      userRole: role as any,
      action,
      details,
      status,
    };
    logs.push(newLog);
    store.setItem(KEYS.LOGS, JSON.stringify(logs));
  },

  clearLogs() {
    store.setItem(KEYS.LOGS, JSON.stringify([]));
  },

  // ── Config ─────────────────────────────────────────────────────────────────
  getConfig(): SystemConfig {
    const data = store.getItem(KEYS.CONFIG);
    return data ? JSON.parse(data) : INITIAL_CONFIG;
  },

  saveConfig(config: SystemConfig) {
    store.setItem(KEYS.CONFIG, JSON.stringify(config));
  },

  // ── Auth/Session ───────────────────────────────────────────────────────────
  getCurrentUserId(): string | null {
    return store.getItem(KEYS.CURRENT_USER_ID);
  },

  getCurrentUser(): User | null {
    const userId = this.getCurrentUserId();
    if (!userId) return null;
    const users = this.getUsers();
    return users.find(u => u.id === userId) || null;
  },

  getCurrentUserWithEvolution(): User | null {
    const user = this.getCurrentUser();
    if (!user) return null;
    return this.ensureEvolutionData(user);
  },

  setCurrentUser(userId: string) {
    store.setItem(KEYS.CURRENT_USER_ID, userId);
    const user = this.getUsers().find(u => u.id === userId);
    if (user) {
      this.addLog(
        user.id,
        user.name,
        user.role,
        'Mudança de Perfil',
        `Usuário mudou de perfil ativo para ${user.name} (${user.role}).`
      );
    }
  },

  logout() {
    store.removeItem(KEYS.CURRENT_USER_ID);
  },

  resetDB() {
    // Com servidor, restaurar a semente apagaria os dados da escola: não é feito pelo app
    if (SERVER_MODE) return;
    initializeDB(true);
    const currentUser = this.getCurrentUser();
    if (currentUser) {
      this.addLog(
        currentUser.id,
        currentUser.name,
        currentUser.role,
        'Restauração de Sistema',
        'Banco de dados restaurado com sucesso para as configurações originais de fábrica.',
        'warning'
      );
    }
  },

  // ── Academic Records ───────────────────────────────────────────────────────

  getAllAcademicRecords(): AcademicRecord[] {
    const data = store.getItem(KEYS.ACADEMIC_RECORDS);
    return data ? JSON.parse(data) : [];
  },

  initAcademicRecord(userId: string): AcademicRecord {
    const records = this.getAllAcademicRecords();
    const existing = records.find(r => r.userId === userId);
    if (existing) return existing;
    const newRecord = this.buildAcademicRecord(userId);
    records.push(newRecord);
    store.setItem(KEYS.ACADEMIC_RECORDS, JSON.stringify(records));
    return newRecord;
  },

  /** Histórico novo, ainda não salvo (montado a partir dos cursos em que o aluno está) */
  buildAcademicRecord(userId: string): AcademicRecord {
    const user = this.getUsers().find(u => u.id === userId);
    const courses = this.getCourses();

    // Build initial enrollment history from the User's enrolledCourses
    const enrollmentHistory: EnrollmentEntry[] = (user?.enrolledCourses || []).map(courseId => {
      const course = courses.find(c => c.id === courseId);
      const totalLessons = course?.modules.reduce((acc, m) => acc + m.lessons.length, 0) || 1;
      const completed = (user?.completedLessons || []).filter(lid =>
        course?.modules.some(m => m.lessons.some(l => l.id === lid))
      ).length;
      return {
        id: `enroll-${userId}-${courseId}`,
        courseId,
        courseName: course?.title || courseId,
        enrolledAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
        status: 'active' as const,
        progressPercent: Math.round((completed / totalLessons) * 100),
      };
    });

    return {
      userId,
      grades: [],
      enrollmentHistory,
      generalObservations: '',
      updatedAt: new Date().toISOString(),
    };
  },

  /** Ler não grava: sem histórico salvo, devolve um vazio, que só é salvo quando alguém lança algo */
  getAcademicRecord(userId: string): AcademicRecord {
    const records = this.getAllAcademicRecords();
    return records.find(r => r.userId === userId) || this.buildAcademicRecord(userId);
  },

  saveAcademicRecord(record: AcademicRecord) {
    const records = this.getAllAcademicRecords();
    const index = records.findIndex(r => r.userId === record.userId);
    const updated = { ...record, updatedAt: new Date().toISOString() };
    if (index !== -1) {
      records[index] = updated;
    } else {
      records.push(updated);
    }
    store.setItem(KEYS.ACADEMIC_RECORDS, JSON.stringify(records));
  },

  addGrade(userId: string, entry: Omit<GradeEntry, 'id'>): GradeEntry {
    const record = this.getAcademicRecord(userId);
    const newEntry: GradeEntry = { ...entry, id: `grade-${Date.now()}-${Math.random().toString(36).slice(2)}` };
    record.grades.push(newEntry);
    this.saveAcademicRecord(record);
    return newEntry;
  },

  updateGrade(userId: string, entry: GradeEntry) {
    const record = this.getAcademicRecord(userId);
    const idx = record.grades.findIndex(g => g.id === entry.id);
    if (idx !== -1) record.grades[idx] = entry;
    this.saveAcademicRecord(record);
  },

  removeGrade(userId: string, gradeId: string) {
    const record = this.getAcademicRecord(userId);
    record.grades = record.grades.filter(g => g.id !== gradeId);
    this.saveAcademicRecord(record);
  },

  addEnrollment(userId: string, entry: Omit<EnrollmentEntry, 'id'>): EnrollmentEntry {
    const record = this.getAcademicRecord(userId);
    const newEntry: EnrollmentEntry = { ...entry, id: `enroll-${Date.now()}-${Math.random().toString(36).slice(2)}` };
    // Remove duplicate if exists
    record.enrollmentHistory = record.enrollmentHistory.filter(e => e.courseId !== entry.courseId);
    record.enrollmentHistory.push(newEntry);
    this.saveAcademicRecord(record);

    // Also update User.enrolledCourses
    const users = this.getUsers();
    const user = users.find(u => u.id === userId);
    if (user && !user.enrolledCourses.includes(entry.courseId)) {
      user.enrolledCourses.push(entry.courseId);
      this.updateUser(user);
    }
    return newEntry;
  },

  updateEnrollmentStatus(userId: string, courseId: string, status: EnrollmentEntry['status']) {
    const record = this.getAcademicRecord(userId);
    const entry = record.enrollmentHistory.find(e => e.courseId === courseId);
    if (entry) {
      entry.status = status;
      if (status === 'completed') entry.completedAt = new Date().toISOString();
    }
    this.saveAcademicRecord(record);

    // Sync User.enrolledCourses
    const users = this.getUsers();
    const user = users.find(u => u.id === userId);
    if (user) {
      if (status === 'dropped') {
        user.enrolledCourses = user.enrolledCourses.filter(id => id !== courseId);
      }
      this.updateUser(user);
    }
  },

  updateGeneralObservations(userId: string, text: string) {
    const record = this.getAcademicRecord(userId);
    record.generalObservations = text;
    this.saveAcademicRecord(record);
  },

  // ── Turma & Chamada ────────────────────────────────────────────────────────

  getAttendanceRecords(): AttendanceRecord[] {
    const data = store.getItem(KEYS.ATTENDANCE);
    return data ? JSON.parse(data) : [];
  },

  getAttendanceForStudent(studentId: string): AttendanceRecord[] {
    return this.getAttendanceRecords()
      .filter(r => r.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  getAttendanceForClassAndDate(schoolClass: string, date: string): AttendanceRecord[] {
    return this.getAttendanceRecords().filter(r => r.schoolClass === schoolClass && r.date === date);
  },

  /**
   * Registra a presença/falta de um estudante numa data (chave natural: studentId + date).
   * Idempotente (Regra de Negócio B1): chamar de novo para a mesma data apenas atualiza o
   * registro existente — nunca duplica. `xpShouldBeGranted` só vem `true` uma única vez por
   * studentId+date, para sempre — mesmo que o instrutor alterne presente/falta várias vezes
   * no mesmo dia. É o próprio módulo que garante essa invariante (campo `xpGranted`, que uma
   * vez `true` nunca volta a `false`), não quem o chama.
   */
  recordAttendance(studentId: string, schoolClass: string, date: string, present: boolean, instructorId: string): { record: AttendanceRecord; xpShouldBeGranted: boolean } {
    const records = this.getAttendanceRecords();
    const idx = records.findIndex(r => r.studentId === studentId && r.date === date);
    const existing = idx !== -1 ? records[idx] : null;
    const xpShouldBeGranted = present && !existing?.xpGranted;

    const record: AttendanceRecord = {
      id: existing?.id ?? `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId,
      schoolClass,
      date,
      present,
      xpGranted: !!existing?.xpGranted || xpShouldBeGranted,
      recordedByInstructorId: instructorId,
      recordedAt: new Date().toISOString(),
    };

    if (idx !== -1) {
      records[idx] = record;
    } else {
      records.push(record);
    }
    store.setItem(KEYS.ATTENDANCE, JSON.stringify(records));
    return { record, xpShouldBeGranted };
  },

  /** Registra (ou limpa, com texto vazio) a justificativa de uma falta */
  justifyAbsence(studentId: string, date: string, justification: string) {
    const records = this.getAttendanceRecords();
    const idx = records.findIndex(r => r.studentId === studentId && r.date === date);
    if (idx === -1 || records[idx].present) return;
    records[idx] = { ...records[idx], justification: justification.trim() || undefined };
    store.setItem(KEYS.ATTENDANCE, JSON.stringify(records));
  },

  // ── Busca ativa: casos de infrequência ─────────────────────────────────────

  getAttendanceCases(): AttendanceCase[] {
    return readJson<AttendanceCase[]>(KEYS.ATTENDANCE_CASES, []);
  },

  saveAttendanceCase(c: AttendanceCase) {
    const list = this.getAttendanceCases();
    const idx = list.findIndex(x => x.id === c.id);
    if (idx >= 0) list[idx] = c;
    else list.push(c);
    store.setItem(KEYS.ATTENDANCE_CASES, JSON.stringify(list));
  },

  openAttendanceCase(student: User, reason: string, by: { id: string; name: string }): AttendanceCase {
    const existing = this.getAttendanceCases().find(c => c.studentId === student.id && c.status !== 'CLOSED');
    if (existing) return existing;
    const c: AttendanceCase = {
      id: newId('case'), studentId: student.id, studentName: student.name, schoolClass: student.schoolClass,
      status: 'OPEN', reason, openedAt: new Date().toISOString(), openedById: by.id, openedByName: by.name, actions: [],
    };
    this.saveAttendanceCase(c);
    return c;
  },

  addAttendanceCaseAction(caseId: string, action: Omit<AttendanceCaseAction, 'id' | 'at'> & { at?: string }): AttendanceCase | null {
    const c = this.getAttendanceCases().find(x => x.id === caseId);
    if (!c) return null;
    const updated = applyCaseAction(c, { ...action, id: newId('act'), at: action.at ?? new Date().toISOString() });
    if (updated === c) return null;
    this.saveAttendanceCase(updated);
    return updated;
  },

  // ── Missões ────────────────────────────────────────────────────────────────

  getMissions(): Mission[] {
    const data = store.getItem(KEYS.MISSIONS);
    return data ? JSON.parse(data) : [];
  },

  saveMissions(missions: Mission[]) {
    store.setItem(KEYS.MISSIONS, JSON.stringify(missions));
  },

  addMission(mission: Mission) {
    const missions = this.getMissions();
    missions.push(mission);
    this.saveMissions(missions);
  },

  updateMission(updated: Mission) {
    const missions = this.getMissions();
    const idx = missions.findIndex(m => m.id === updated.id);
    if (idx !== -1) {
      missions[idx] = updated;
      this.saveMissions(missions);
    }
  },

  deleteMission(id: string) {
    const missions = this.getMissions().filter(m => m.id !== id);
    this.saveMissions(missions);
  },

  getMissionSubmissions(): MissionSubmission[] {
    const data = store.getItem(KEYS.MISSION_SUBMISSIONS);
    return data ? JSON.parse(data) : [];
  },

  saveMissionSubmissions(submissions: MissionSubmission[]) {
    store.setItem(KEYS.MISSION_SUBMISSIONS, JSON.stringify(submissions));
  },

  addMissionSubmission(submission: MissionSubmission) {
    const submissions = this.getMissionSubmissions();
    submissions.push(submission);
    this.saveMissionSubmissions(submissions);
  },

  updateMissionSubmission(updated: MissionSubmission) {
    const submissions = this.getMissionSubmissions();
    const idx = submissions.findIndex(s => s.id === updated.id);
    if (idx !== -1) {
      submissions[idx] = updated;
      this.saveMissionSubmissions(submissions);
    }
  },

  reviewMissionSubmission(
    submissionId: string,
    status: 'APPROVED' | 'REJECTED',
    reviewNote: string,
    reviewerId: string,
    reviewerName: string
  ): MissionSubmission | null {
    const submissions = this.getMissionSubmissions();
    const idx = submissions.findIndex(s => s.id === submissionId);
    if (idx === -1) return null;

    // Só submissões pendentes podem ser avaliadas: reavaliar uma já aprovada pagaria a recompensa de novo
    if (submissions[idx].status !== 'PENDING') return null;

    const mission = this.getMissions().find(m => m.id === submissions[idx].missionId);
    const student = this.getUsers().find(u => u.id === submissions[idx].studentId);

    if (!mission) {
      // Missão excluída: registra a decisão sem conceder recompensa
      submissions[idx] = { ...submissions[idx], status, reviewNote, reviewedAt: new Date().toISOString(), reviewedByInstructorId: reviewerId, reviewedByInstructorName: reviewerName };
      this.saveMissionSubmissions(submissions);
      return submissions[idx];
    }

    // XP, Marco e level up passam pelo EvolutionEngine (idempotente por missão)
    const { submission: reviewed, xpGrantResult } = reviewSubmission(
      submissions[idx], mission, student?.rpgCharacter, status, reviewNote, parseSchoolYear(student?.schoolClass)
    );
    const firstReward = !!xpGrantResult && xpGrantResult.newMilestones.some(
      m => m.source === 'mission_completed' && m.relatedEntityId === mission.id
    );
    const coins = firstReward ? (mission.coinsReward ?? 0) : 0;

    const submission: MissionSubmission = {
      ...reviewed,
      reviewedByInstructorId: reviewerId,
      reviewedByInstructorName: reviewerName,
      xpAwarded: xpGrantResult?.xpGained,
      coinsAwarded: status === 'APPROVED' ? coins : undefined,
    };
    submissions[idx] = submission;
    this.saveMissionSubmissions(submissions);

    if (student && xpGrantResult) {
      let character = xpGrantResult.character;

      if (firstReward && mission.statBonus) {
        character = {
          ...character,
          stats: {
            strength: character.stats.strength + (mission.statBonus.strength ?? 0),
            intelligence: character.stats.intelligence + (mission.statBonus.intelligence ?? 0),
            dexterity: character.stats.dexterity + (mission.statBonus.dexterity ?? 0),
          },
        };
      }

      // Regra M3: bônus de conclusão de todas as Missões Comuns ativas
      if (mission.type === 'COMMON') {
        const activeCommon = getActiveCommonMissionsFor(this.getMissions(), student);
        const bonus = getWeeklyCompletionBonus(activeCommon, submissions, student.id, character, parseSchoolYear(student.schoolClass));
        if (bonus) character = bonus.character;
      }

      this.updateUser({ ...student, rpgCharacter: character });

      if (coins > 0) {
        const userInv = this.getUserInventory(student.id);
        this.saveUserInventory(student.id, { ...userInv, coins: userInv.coins + coins });
      }

      // Animação de missão conquistada, assistida pelo aluno na próxima vez que entrar
      if (status === 'APPROVED' && firstReward) {
        const levelUp = student.rpgCharacter ? heroEventForLevelUp(student.id, student.rpgCharacter.level, character.level) : null;
        this.pushHeroEvents([heroEventForMission(student.id, mission.title, xpGrantResult.xpGained, coins), ...(levelUp ? [levelUp] : [])]);
      }
    }

    return submission;
  },

  getSubmissionsForStudent(studentId: string): MissionSubmission[] {
    return this.getMissionSubmissions().filter(s => s.studentId === studentId);
  },

  /** Compute average grade for a student (returns null if no grades) */
  getAverageGrade(userId: string): number | null {
    const record = this.getAcademicRecord(userId);
    if (!record.grades.length) return null;
    const sum = record.grades.reduce((acc, g) => acc + g.grade, 0);
    return Math.round((sum / record.grades.length) * 10) / 10;
  },

  /** Check if user has evolution data, and migrate if needed */
  ensureEvolutionData(user: User): User {
    if (user.role !== 'STUDENT') return user;
    if (!user.rpgCharacter) return user;
    
    const char = user.rpgCharacter;
    let needsUpdate = false;
    
    if (!char.dailyProgress) {
      (char as any).dailyProgress = {
        lastActivityDate: new Date().toISOString(),
        currentStreak: 0,
        longestStreak: 0,
        xpGainedToday: 0,
        dailyTasksCompleted: [],
        lastDailyReset: new Date().toISOString(),
      };
      needsUpdate = true;
    }
    
    if (!char.milestones) {
      (char as any).milestones = [];
      needsUpdate = true;
    }
    
    if (needsUpdate) {
      this.updateUser(user);
    }
    
    return user;
  },

  /** Compute overall completion percentage for a student across enrolled courses */
  getOverallProgress(userId: string): number {
    const user = this.getUsers().find(u => u.id === userId);
    if (!user || !user.enrolledCourses.length) return 0;
    const courses = this.getCourses();
    let totalLessons = 0;
    let completedLessons = 0;
    user.enrolledCourses.forEach(courseId => {
      const course = courses.find(c => c.id === courseId);
      if (!course) return;
      const lessons = course.modules.flatMap(m => m.lessons);
      totalLessons += lessons.length;
      completedLessons += lessons.filter(l => user.completedLessons.includes(l.id)).length;
    });
    return totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
  },

  // ── Guardian Links ──────────────────────────────────────────────────────────
  getGuardianLinks(): GuardianLink[] {
    const data = store.getItem(KEYS.GUARDIAN_LINKS);
    return data ? JSON.parse(data) : [];
  },

  saveGuardianLinks(links: GuardianLink[]) {
    store.setItem(KEYS.GUARDIAN_LINKS, JSON.stringify(links));
  },

  getStudentsForGuardian(guardianUserId: string): User[] {
    const links = this.getGuardianLinks().filter(l => l.guardianUserId === guardianUserId);
    const studentIds = new Set(links.map(l => l.studentUserId));
    return this.getUsers().filter(u => studentIds.has(u.id));
  },

  getGuardiansForStudent(studentUserId: string): { guardian: User; relationship: string; linkId: string }[] {
    const links = this.getGuardianLinks().filter(l => l.studentUserId === studentUserId);
    const users = this.getUsers();
    return links
      .map(l => {
        const guardian = users.find(u => u.id === l.guardianUserId);
        return guardian ? { guardian, relationship: l.relationship, linkId: l.id } : null;
      })
      .filter((item): item is { guardian: User; relationship: string; linkId: string } => item !== null);
  },

  addGuardianLink(link: GuardianLink) {
    const links = this.getGuardianLinks();
    if (!links.some(l => l.guardianUserId === link.guardianUserId && l.studentUserId === link.studentUserId)) {
      links.push(link);
      this.saveGuardianLinks(links);
    }
  },

  removeGuardianLink(linkId: string) {
    const links = this.getGuardianLinks().filter(l => l.id !== linkId);
    this.saveGuardianLinks(links);
  },

  /** Consentimento do responsável para o tratamento dos dados do aluno (LGPD, art. 14 §1º) */
  setGuardianConsent(guardianUserId: string, studentUserId: string, consent: boolean) {
    this.saveGuardianLinks(this.getGuardianLinks().map(l =>
      l.guardianUserId === guardianUserId && l.studentUserId === studentUserId
        ? { ...l, privacyConsentAt: consent ? new Date().toISOString() : undefined }
        : l));
  },

  // ── Escuta das famílias ────────────────────────────────────────────────────

  getFamilySurveys(): FamilySurvey[] {
    return readJson<FamilySurvey[]>(KEYS.FAMILY_SURVEYS, []);
  },

  saveFamilySurvey(survey: FamilySurvey) {
    const list = this.getFamilySurveys();
    const idx = list.findIndex(s => s.id === survey.id);
    if (idx >= 0) list[idx] = survey;
    else list.unshift(survey);
    store.setItem(KEYS.FAMILY_SURVEYS, JSON.stringify(list));
  },

  getFamilySurveyResponses(): FamilySurveyResponse[] {
    return readJson<FamilySurveyResponse[]>(KEYS.FAMILY_SURVEY_RESPONSES, []);
  },

  /** Uma resposta por responsável em cada pesquisa: responder de novo substitui a anterior */
  submitFamilySurveyResponse(surveyId: string, guardianId: string, answers: FamilySurveyResponse['answers']) {
    const list = this.getFamilySurveyResponses().filter(r => !(r.surveyId === surveyId && r.guardianId === guardianId));
    list.push({ id: newId('resp'), surveyId, guardianId, answers, answeredAt: new Date().toISOString() });
    store.setItem(KEYS.FAMILY_SURVEY_RESPONSES, JSON.stringify(list));
  },

  // ── Encerramento do ano letivo e rematrícula ──────────────────────────────
  getYearClosings(): YearClosing[] {
    return readJson<YearClosing[]>(KEYS.YEAR_CLOSINGS, []).sort((a, b) => b.year - a.year);
  },

  getYearClosing(year: number): YearClosing | undefined {
    return this.getYearClosings().find(c => c.year === year);
  },

  saveYearClosing(closing: YearClosing) {
    const list = this.getYearClosings().filter(c => c.year !== closing.year);
    list.push(closing);
    store.setItem(KEYS.YEAR_CLOSINGS, JSON.stringify(list));
  },

  updateYearClosingRow(year: number, studentId: string, patch: Partial<YearClosingRow>, by: { name: string }) {
    const closing = this.getYearClosing(year);
    if (!closing) return;
    this.saveYearClosing({
      ...closing,
      rows: closing.rows.map(r => (r.studentId === studentId ? { ...r, ...patch, updatedAt: new Date().toISOString(), updatedByName: by.name } : r)),
    });
  },

  // ── Financial / Invoices (Entrega F) ──────────────────────────────────────
  getRawInvoices(): Invoice[] {
    const data = store.getItem(KEYS.INVOICES);
    return data ? JSON.parse(data) : [];
  },

  saveInvoices(invoices: Invoice[]) {
    store.setItem(KEYS.INVOICES, JSON.stringify(invoices));
  },

  getInvoices(): Invoice[] {
    const raw = this.getRawInvoices();
    const resolved = resolveInvoicesStatus(raw);
    if (JSON.stringify(raw) !== JSON.stringify(resolved)) {
      this.saveInvoices(resolved);
    }
    return resolved;
  },

  getInvoicesForStudent(studentId: string): Invoice[] {
    return this.getInvoices().filter(inv => inv.studentId === studentId);
  },

  addInvoice(invoice: Invoice) {
    const invoices = this.getRawInvoices();
    invoices.push(invoice);
    this.saveInvoices(invoices);
  },

  markInvoicePaid(invoiceId: string) {
    const invoices = this.getRawInvoices();
    const idx = invoices.findIndex(i => i.id === invoiceId);
    if (idx !== -1) {
      invoices[idx] = {
        ...invoices[idx],
        status: 'PAID',
        paidAt: new Date().toISOString(),
      };
      this.saveInvoices(invoices);
    }
  },

  deleteInvoice(invoiceId: string) {
    const invoices = this.getRawInvoices().filter(i => i.id !== invoiceId);
    this.saveInvoices(invoices);
  },

  // ── Communication / Announcements (Entrega G) ─────────────────────────────
  getAnnouncements(): Announcement[] {
    const data = store.getItem(KEYS.ANNOUNCEMENTS);
    return data ? JSON.parse(data) : [];
  },

  saveAnnouncements(announcements: Announcement[]) {
    store.setItem(KEYS.ANNOUNCEMENTS, JSON.stringify(announcements));
  },

  addAnnouncement(announcement: Announcement) {
    const list = this.getAnnouncements();
    list.unshift(announcement);
    this.saveAnnouncements(list);
  },

  deleteAnnouncement(id: string) {
    const list = this.getAnnouncements().filter(a => a.id !== id);
    this.saveAnnouncements(list);
  },

  /** Regra G1: Filtra avisos por audiência (Escola toda ou Turma do Aluno/Responsável) */
  getAnnouncementsForUser(user: User): Announcement[] {
    const all = this.getAnnouncements();
    if (user.role === 'ADMIN' || user.role === 'INSTRUCTOR') {
      return all;
    }

    if (user.role === 'STUDENT') {
      return all.filter(a =>
        a.audience === 'SCHOOL' ||
        (typeof a.audience === 'object' && a.audience.schoolClass === user.schoolClass)
      );
    }

    if (user.role === 'GUARDIAN') {
      const students = this.getStudentsForGuardian(user.id);
      const studentClasses = new Set(students.map(s => s.schoolClass).filter(Boolean));
      return all.filter(a =>
        a.audience === 'SCHOOL' ||
        (typeof a.audience === 'object' && studentClasses.has(a.audience.schoolClass))
      );
    }

    return all.filter(a => a.audience === 'SCHOOL');
  },

  // ── Communication / Direct Messages (Entrega G) ────────────────────────────
  getDirectMessages(): DirectMessage[] {
    const data = store.getItem(KEYS.DIRECT_MESSAGES);
    return data ? JSON.parse(data) : [];
  },

  saveDirectMessages(messages: DirectMessage[]) {
    store.setItem(KEYS.DIRECT_MESSAGES, JSON.stringify(messages));
  },

  sendDirectMessage(fromUser: User, toUser: User, body: string, studentId?: string): DirectMessage {
    const list = this.getDirectMessages();
    const newMsg: DirectMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromUserId: fromUser.id,
      fromUserName: fromUser.name,
      toUserId: toUser.id,
      toUserName: toUser.name,
      studentId,
      body,
      createdAt: new Date().toISOString(),
    };
    list.push(newMsg);
    this.saveDirectMessages(list);
    return newMsg;
  },

  getDirectMessagesForUser(userId: string): DirectMessage[] {
    const all = this.getDirectMessages();
    return all.filter(m => m.fromUserId === userId || m.toUserId === userId);
  },

  // ── Skill Nodes (Árvore de Habilidades) ──────────────────────────────────
  getSkillNodes(): SkillNode[] {
    const data = store.getItem(KEYS.SKILL_NODES);
    return data ? JSON.parse(data) : INITIAL_SKILL_NODES;
  },

  // ── Inventory Items (Loja de Inventário) ──────────────────────────────────
  getInventoryItems(): InventoryItem[] {
    const data = store.getItem(KEYS.INVENTORY_ITEMS);
    return data ? JSON.parse(data) : INITIAL_INVENTORY_ITEMS;
  },

  getUserInventory(userId: string): UserInventory {
    try {
      const data = store.getItem(KEYS.USER_INVENTORIES);
      const dict: Record<string, UserInventory> = data ? JSON.parse(data) : {};
      if (dict[userId]) return dict[userId];
    } catch {}
    return { coins: 120, ownedItemIds: [], unlockedSkillIds: ['skill-warrior-1', 'skill-mage-1', 'skill-queen-1', 'skill-pirate-1'] };
  },

  saveUserInventory(userId: string, inv: UserInventory) {
    try {
      const data = store.getItem(KEYS.USER_INVENTORIES);
      const dict: Record<string, UserInventory> = data ? JSON.parse(data) : {};
      dict[userId] = inv;
      store.setItem(KEYS.USER_INVENTORIES, JSON.stringify(dict));
    } catch {}
  },

  // ── Boss Fights (Desafios Colaborativos da Turma) ─────────────────────────
  getBossFights(): BossFight[] {
    const data = store.getItem(KEYS.BOSS_FIGHTS);
    return data ? JSON.parse(data) : INITIAL_BOSS_FIGHTS;
  },

  saveBossFight(boss: BossFight) {
    const fights = this.getBossFights();
    const idx = fights.findIndex(b => b.id === boss.id);
    if (idx >= 0) fights[idx] = boss;
    else fights.push(boss);
    store.setItem(KEYS.BOSS_FIGHTS, JSON.stringify(fights));
  },

  dealDamageToBoss(bossId: string, damage: number): BossFight | null {
    const fights = this.getBossFights();
    const boss = fights.find(b => b.id === bossId);
    if (!boss || boss.status === 'VICTORIOUS') return null;

    boss.currentHp = Math.max(0, boss.currentHp - damage);
    if (boss.currentHp === 0) {
      boss.status = 'VICTORIOUS';
    }
    this.saveBossFight(boss);
    return boss;
  },

  deleteBossFight(bossId: string) {
    const fights = this.getBossFights().filter(b => b.id !== bossId);
    store.setItem(KEYS.BOSS_FIGHTS, JSON.stringify(fights));
  },

  // ── Central de Atendimento (Agendamento) ──────────────────────────────────
  getStudentAppointments(): StudentAppointment[] {
    const data = store.getItem(KEYS.STUDENT_APPOINTMENTS);
    return data ? JSON.parse(data) : INITIAL_STUDENT_APPOINTMENTS;
  },

  saveStudentAppointment(app: StudentAppointment) {
    const list = this.getStudentAppointments();
    const idx = list.findIndex(a => a.id === app.id);
    if (idx >= 0) list[idx] = app;
    else list.push(app);
    store.setItem(KEYS.STUDENT_APPOINTMENTS, JSON.stringify(list));
  },

  // ── Ouvidoria Escolar (Canal de Denúncias Seguras) ───────────────────────
  getSchoolReports(): SchoolReport[] {
    const data = store.getItem(KEYS.SCHOOL_REPORTS);
    return data ? JSON.parse(data) : INITIAL_SCHOOL_REPORTS;
  },

  saveSchoolReport(rep: SchoolReport) {
    const list = this.getSchoolReports();
    const idx = list.findIndex(r => r.id === rep.id);
    if (idx >= 0) list[idx] = rep;
    else list.push(rep);
    store.setItem(KEYS.SCHOOL_REPORTS, JSON.stringify(list));
  },

  // ── Habilidades por Matéria ───────────────────────────────────────────────
  getSubjectSkills(): SubjectSkill[] {
    try {
      const data = store.getItem(KEYS.SUBJECT_SKILLS);
      if (!data) return INITIAL_SUBJECT_SKILLS;
      // Catálogo salvo antes dos códigos BNCC: completa só o que falta, sem desfazer edições da escola
      const saved: SubjectSkill[] = JSON.parse(data);
      const seed = new Map(INITIAL_SUBJECT_SKILLS.map(s => [s.id, s]));
      return saved.map(s => {
        const base = seed.get(s.id);
        if (!base || s.bnccCode || !base.bnccCode) return s;
        return { ...s, bnccCode: base.bnccCode, competencies: s.competencies ?? base.competencies };
      });
    } catch {
      return INITIAL_SUBJECT_SKILLS;
    }
  },

  saveSubjectSkills(skills: SubjectSkill[]) {
    store.setItem(KEYS.SUBJECT_SKILLS, JSON.stringify(skills));
  },

  getSkillAssessments(): SkillAssessment[] {
    try {
      const data = store.getItem(KEYS.SKILL_ASSESSMENTS);
      return data ? JSON.parse(data) : INITIAL_SKILL_ASSESSMENTS;
    } catch {
      return INITIAL_SKILL_ASSESSMENTS;
    }
  },

  /**
   * Registra a avaliação de uma habilidade e aplica as recompensas no personagem do aluno
   * (superação, domínio e mestre da disciplina), sempre pelo motor de evolução.
   */
  assessSkill(
    studentId: string,
    skillId: string,
    score: number,
    note: string | undefined,
    assessor: { id: string; name: string },
    kind: AssessmentKind = 'FORMATIVE'
  ): { assessment: SkillAssessment; reward: SkillRewardResult | null } | null {
    const skills = this.getSubjectSkills();
    const skill = skills.find(s => s.id === skillId);
    const student = this.getUsers().find(u => u.id === studentId);
    if (!skill || !student || !Number.isFinite(score) || score < 0 || score > 10) return null;

    const all = this.getSkillAssessments();
    const previous = getStudentAssessments(all, studentId);
    const assessment: SkillAssessment = {
      id: `ska-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId,
      skillId,
      score: Math.round(score * 10) / 10,
      note: note?.trim() || undefined,
      assessedById: assessor.id,
      assessedByName: assessor.name,
      assessedAt: new Date().toISOString(),
      ...(kind !== 'FORMATIVE' ? { kind } : {}),
    };
    store.setItem(KEYS.SKILL_ASSESSMENTS, JSON.stringify([...all, assessment]));

    let reward: SkillRewardResult | null = null;
    if (student.rpgCharacter && kind !== 'DIAGNOSTIC') {
      reward = rewardSkillAssessment(student.rpgCharacter, skill, skills, previous, assessment);
      this.updateUser({ ...student, rpgCharacter: reward.character });
      const levelUp = heroEventForLevelUp(studentId, student.rpgCharacter.level, reward.character.level);
      const events = [...heroEventsFromSkillReward(studentId, skill.title, reward), ...(levelUp ? [levelUp] : [])];
      if (events.length) this.pushHeroEvents(events);
    }
    return { assessment, reward };
  },

  // ─── Eventos do herói (animações de recompensa) ────────────────────────────

  getHeroEvents(): HeroEvent[] {
    try {
      return JSON.parse(store.getItem(KEYS.HERO_EVENTS) || '[]');
    } catch {
      return [];
    }
  },

  pushHeroEvents(events: HeroEvent[]) {
    if (!events.length) return;
    store.setItem(KEYS.HERO_EVENTS, JSON.stringify(appendHeroEvents(this.getHeroEvents(), events)));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('hero-events-changed'));
  },

  getUnseenHeroEvents(studentId: string): HeroEvent[] {
    return this.getHeroEvents().filter(e => e.studentId === studentId && !e.seen);
  },

  markHeroEventsSeen(ids: string[]) {
    const set = new Set(ids);
    store.setItem(KEYS.HERO_EVENTS, JSON.stringify(this.getHeroEvents().map(e => (set.has(e.id) ? { ...e, seen: true } : e))));
  },
};

// ─── Evolution Migration (run after db is defined) ────────────────────────────

/** Migrate existing users to include evolution fields if missing */
export function migrateEvolutionFields() {
  try {
    const users = db.getUsers();
    let changed = false;

    const migrated = users.map(user => {
      if (user.role !== 'STUDENT' || !user.rpgCharacter) return user;
      const char = user.rpgCharacter;
      const needsMigration = !(char as any).dailyProgress || !(char as any).milestones;
      if (!needsMigration) return user;

      changed = true;
      return {
        ...user,
        rpgCharacter: {
          ...char,
          dailyProgress: (char as any).dailyProgress || {
            lastActivityDate: new Date().toISOString(),
            currentStreak: 0,
            longestStreak: 0,
            xpGainedToday: 0,
            dailyTasksCompleted: [],
            lastDailyReset: new Date().toISOString(),
          },
          milestones: (char as any).milestones || [],
        },
      };
    });

    if (changed) {
      db.saveUsers(migrated);
    }
  } catch (e) {
    // Silent fail on migration
  }
}

// Run migration (com servidor, os cadastros vêm prontos de lá: abrir o app não grava nada)
try {
  if (!SERVER_MODE) migrateEvolutionFields();
} catch {
  // Silent fail
}
