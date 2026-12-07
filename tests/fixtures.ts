import type { Mission, MissionSubmission, RpgCharacter, User } from '../src/types';

export function makeCharacter(overrides: Partial<RpgCharacter> = {}): RpgCharacter {
  const now = new Date().toISOString();
  return {
    selectedClass: 'WARRIOR',
    level: 1,
    xp: 0,
    unlockedSkills: [],
    stats: { strength: 5, intelligence: 5, dexterity: 5 },
    milestones: [],
    dailyProgress: {
      lastActivityDate: now,
      currentStreak: 0,
      longestStreak: 0,
      xpGainedToday: 0,
      dailyTasksCompleted: [],
      lastDailyReset: now,
    },
    ...overrides,
  };
}

export function makeStudent(overrides: Partial<User> = {}): User {
  return {
    id: 'student-1',
    name: 'Aluno Teste',
    email: 'aluno@teste.local',
    role: 'STUDENT',
    enrolledCourses: ['course-1'],
    completedLessons: [],
    unlockedBadges: [],
    teacherNotes: [],
    rpgCharacter: makeCharacter(),
    ...overrides,
  };
}

export function makeMission(overrides: Partial<Mission> = {}): Mission {
  const day = 24 * 60 * 60 * 1000;
  return {
    id: 'mission-1',
    courseId: 'course-1',
    instructorId: 'instructor-1',
    title: 'Missão Teste',
    description: 'Descrição',
    type: 'COMMON',
    xpReward: 120,
    milestoneType: 'HERO',
    requiresValidation: true,
    availableFrom: new Date(Date.now() - day).toISOString(),
    dueAt: new Date(Date.now() + 7 * day).toISOString(),
    createdAt: new Date(Date.now() - day).toISOString(),
    ...overrides,
  } as Mission;
}

export function makeSubmission(overrides: Partial<MissionSubmission> = {}): MissionSubmission {
  return {
    id: `sub-${Math.random().toString(36).slice(2, 8)}`,
    missionId: 'mission-1',
    studentId: 'student-1',
    status: 'PENDING',
    submittedAt: new Date().toISOString(),
    ...overrides,
  };
}
