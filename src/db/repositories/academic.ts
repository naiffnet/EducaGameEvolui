import type { AcademicRecord, GradeEntry, EnrollmentEntry, User } from '../../types';
import { newId } from '../../lib/ids';
import { KEYS, readJson, writeJson } from '../storage';
import { usersRepository } from './users';
import { coursesRepository } from './courses';

/** Histórico escolar: notas, matrículas em cursos e progresso */
export const academicRepository = {
  getAllAcademicRecords: (): AcademicRecord[] => readJson(KEYS.ACADEMIC_RECORDS, []),

  initAcademicRecord(userId: string): AcademicRecord {
    const records = academicRepository.getAllAcademicRecords();
    const existing = records.find(r => r.userId === userId);
    if (existing) return existing;
    const newRecord = academicRepository.buildAcademicRecord(userId);
    records.push(newRecord);
    writeJson(KEYS.ACADEMIC_RECORDS, records);
    return newRecord;
  },

  /** Histórico novo, ainda não salvo (montado a partir dos cursos em que o aluno está) */
  buildAcademicRecord(userId: string): AcademicRecord {
    const user = usersRepository.getUsers().find(u => u.id === userId);
    const courses = coursesRepository.getCourses();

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
    const records = academicRepository.getAllAcademicRecords();
    return records.find(r => r.userId === userId) || academicRepository.buildAcademicRecord(userId);
  },

  saveAcademicRecord(record: AcademicRecord) {
    const records = academicRepository.getAllAcademicRecords();
    const index = records.findIndex(r => r.userId === record.userId);
    const updated = { ...record, updatedAt: new Date().toISOString() };
    if (index !== -1) {
      records[index] = updated;
    } else {
      records.push(updated);
    }
    writeJson(KEYS.ACADEMIC_RECORDS, records);
  },

  /** Conta excluída: guarda as notas e matrículas do aluno, identificadas; histórico vazio é apagado */
  closeAcademicRecord(user: User) {
    const records = academicRepository.getAllAcademicRecords();
    const hasHistory = (r: AcademicRecord) => user.role === 'STUDENT' && (r.grades.length > 0 || r.enrollmentHistory.length > 0);
    writeJson(KEYS.ACADEMIC_RECORDS, records
      .filter(r => r.userId !== user.id || hasHistory(r))
      .map(r => (r.userId !== user.id ? r : {
        ...r,
        formerStudent: { name: user.name, schoolClass: user.schoolClass, registrationId: user.registrationId, removedAt: new Date().toISOString() },
      })));
  },

  addGrade(userId: string, entry: Omit<GradeEntry, 'id'>): GradeEntry {
    const record = academicRepository.getAcademicRecord(userId);
    const newEntry: GradeEntry = { ...entry, id: newId('grade') };
    record.grades.push(newEntry);
    academicRepository.saveAcademicRecord(record);
    return newEntry;
  },

  updateGrade(userId: string, entry: GradeEntry) {
    const record = academicRepository.getAcademicRecord(userId);
    const idx = record.grades.findIndex(g => g.id === entry.id);
    if (idx !== -1) record.grades[idx] = entry;
    academicRepository.saveAcademicRecord(record);
  },

  removeGrade(userId: string, gradeId: string) {
    const record = academicRepository.getAcademicRecord(userId);
    record.grades = record.grades.filter(g => g.id !== gradeId);
    academicRepository.saveAcademicRecord(record);
  },

  addEnrollment(userId: string, entry: Omit<EnrollmentEntry, 'id'>): EnrollmentEntry {
    const record = academicRepository.getAcademicRecord(userId);
    const newEntry: EnrollmentEntry = { ...entry, id: newId('enroll') };
    // Remove duplicate if exists
    record.enrollmentHistory = record.enrollmentHistory.filter(e => e.courseId !== entry.courseId);
    record.enrollmentHistory.push(newEntry);
    academicRepository.saveAcademicRecord(record);

    // Also update User.enrolledCourses
    const users = usersRepository.getUsers();
    const user = users.find(u => u.id === userId);
    if (user && !user.enrolledCourses.includes(entry.courseId)) {
      user.enrolledCourses.push(entry.courseId);
      usersRepository.updateUser(user);
    }
    return newEntry;
  },

  updateEnrollmentStatus(userId: string, courseId: string, status: EnrollmentEntry['status']) {
    const record = academicRepository.getAcademicRecord(userId);
    const entry = record.enrollmentHistory.find(e => e.courseId === courseId);
    if (entry) {
      entry.status = status;
      if (status === 'completed') entry.completedAt = new Date().toISOString();
    }
    academicRepository.saveAcademicRecord(record);

    // Sync User.enrolledCourses
    const users = usersRepository.getUsers();
    const user = users.find(u => u.id === userId);
    if (user) {
      if (status === 'dropped') {
        user.enrolledCourses = user.enrolledCourses.filter(id => id !== courseId);
      }
      usersRepository.updateUser(user);
    }
  },

  updateGeneralObservations(userId: string, text: string) {
    const record = academicRepository.getAcademicRecord(userId);
    record.generalObservations = text;
    academicRepository.saveAcademicRecord(record);
  },

  /** Compute average grade for a student (returns null if no grades) */
  getAverageGrade(userId: string): number | null {
    const record = academicRepository.getAcademicRecord(userId);
    if (!record.grades.length) return null;
    const sum = record.grades.reduce((acc, g) => acc + g.grade, 0);
    return Math.round((sum / record.grades.length) * 10) / 10;
  },

  /** Compute overall completion percentage for a student across enrolled courses */
  getOverallProgress(userId: string): number {
    const user = usersRepository.getUsers().find(u => u.id === userId);
    if (!user || !user.enrolledCourses.length) return 0;
    const courses = coursesRepository.getCourses();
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
};
