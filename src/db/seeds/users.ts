import type { User } from '../../types';
import { hashPassword } from '../../engine/AuthUtils';

/** Senha padrão de TODAS as contas semente (ambiente de demonstração). Ver Login.tsx. */
export const SEED_DEMO_PASSWORD = 'estudar123';

/**
 * Conta master do fornecedor (governa toda a plataforma). Só o hash da senha fica no código:
 * a senha em si nunca é gravada no repositório. Para trocá-la, gere o hash com
 * hashPassword(novaSenha, MASTER_EMAIL) e substitua abaixo.
 */
export const MASTER_USER_ID = 'user-master';

export const MASTER_EMAIL = 'naiffnet@educagame.local';

export const MASTER_USER: User = {
  id: MASTER_USER_ID,
  name: 'Master da Plataforma',
  email: MASTER_EMAIL,
  username: 'naiffnet',
  passwordHash: '9f2c417f5523c9bcb1ab3287637eb33dbf5563add5c9f4fbcd3f29598450070e',
  role: 'ADMIN',
  isMaster: true,
  enrolledCourses: [],
  completedLessons: [],
  unlockedBadges: [],
  teacherNotes: [],
};

export const INITIAL_USERS: User[] = [
  {
    id: 'user-student',
    name: 'Ana Silva',
    email: 'ana.silva@escola.com',
    passwordHash: hashPassword(SEED_DEMO_PASSWORD, 'ana.silva@escola.com'),
    role: 'STUDENT',
    schoolClass: '9º Ano A',
    enrolledCourses: ['course-react', 'course-ux'],
    completedLessons: ['lesson-react-1', 'lesson-ux-1'],
    unlockedBadges: ['Primeiro Passo', 'Explorador React', 'Mestre Acessibilidade'],
    teacherNotes: [
      {
        id: 'note-1',
        teacherName: 'Prof. Marcos Paulo',
        text: 'Ana demonstra excelente interesse e participação nas aulas de React. Seu código do botão acessível ficou muito limpo e bem estruturado!',
        date: '2026-07-16T15:30:00.000Z'
      },
      {
        id: 'note-2',
        teacherName: 'Prof. Marcos Paulo',
        text: 'Excelente compreensão das regras de contraste da WCAG no módulo de interfaces inclusivas.',
        date: '2026-07-17T11:00:00.000Z'
      }
    ],
    rpgCharacter: {
      selectedClass: 'MAGE',
      level: 2,
      xp: 150,
      unlockedSkills: ['Alquimia das Cores', 'Teleporte Flexbox'],
      stats: { strength: 8, intelligence: 24, dexterity: 14 },
      milestones: [
        {
          id: 'ms-1',
          type: 'PERSONAL',
          title: 'Primeira Aula!',
          description: 'Completou a primeira aula de React.',
          source: 'lesson_completed',
          achievedAt: '2026-07-15T10:00:00.000Z',
          relatedEntityId: 'lesson-react-1',
        },
        {
          id: 'ms-2',
          type: 'PERSONAL',
          title: 'WCAG Explorador',
          description: 'Completou o módulo de acessibilidade WCAG.',
          source: 'lesson_completed',
          achievedAt: '2026-07-16T14:30:00.000Z',
          relatedEntityId: 'lesson-ux-1',
        },
      ],
      dailyProgress: {
        lastActivityDate: new Date().toISOString(),
        currentStreak: 3,
        longestStreak: 5,
        xpGainedToday: 80,
        dailyTasksCompleted: ['watch_lesson'],
        lastDailyReset: new Date().toISOString(),
      },
    }
  },
  {
    id: 'user-student-pedro',
    name: 'Pedro Alves',
    email: 'pedro.alves@escola.com',
    passwordHash: hashPassword(SEED_DEMO_PASSWORD, 'pedro.alves@escola.com'),
    role: 'STUDENT',
    schoolClass: '9º Ano A',
    enrolledCourses: ['course-react'],
    completedLessons: ['lesson-react-1'],
    unlockedBadges: ['Primeiro Passo', 'Batedor de Bugs'],
    teacherNotes: [],
    rpgCharacter: {
      selectedClass: 'WARRIOR',
      level: 3,
      xp: 320,
      unlockedSkills: ['Bússola de Funções', 'Escudo de Estados', 'Loop Supremo'],
      stats: { strength: 28, intelligence: 12, dexterity: 16 },
      milestones: [
        {
          id: 'ms-p1',
          type: 'PERSONAL',
          title: 'Primeira Conquista!',
          description: 'Completou sua primeira aula.',
          source: 'lesson_completed',
          achievedAt: '2026-07-10T09:00:00.000Z',
          relatedEntityId: 'lesson-react-1',
        },
        {
          id: 'ms-p2',
          type: 'PERSONAL',
          title: 'Depurador Nato',
          description: 'Passou em um exercício de alto nível.',
          source: 'exercise_passed',
          achievedAt: '2026-07-12T11:00:00.000Z',
        },
        {
          id: 'ms-p3',
          type: 'HERO',
          title: '⚡ Loop Supremo',
          description: 'Dominou o conceito de loops em programação.',
          source: 'lesson_completed',
          achievedAt: '2026-07-14T15:00:00.000Z',
        },
      ],
      dailyProgress: {
        lastActivityDate: new Date().toISOString(),
        currentStreak: 7,
        longestStreak: 7,
        xpGainedToday: 120,
        dailyTasksCompleted: ['watch_lesson', 'complete_lesson', 'do_exercise'],
        lastDailyReset: new Date().toISOString(),
      },
    }
  },
  {
    id: 'user-student-juliana',
    name: 'Juliana Santos',
    email: 'juliana.santos@escola.com',
    passwordHash: hashPassword(SEED_DEMO_PASSWORD, 'juliana.santos@escola.com'),
    role: 'STUDENT',
    schoolClass: '9º Ano B',
    enrolledCourses: ['course-ux'],
    completedLessons: ['lesson-ux-1'],
    unlockedBadges: ['Primeiro Passo'],
    teacherNotes: [],
    rpgCharacter: {
      selectedClass: 'RANGER',
      level: 1,
      xp: 60,
      unlockedSkills: ['Visão WCAG'],
      stats: { strength: 10, intelligence: 14, dexterity: 26 },
      milestones: [
        {
          id: 'ms-j1',
          type: 'PERSONAL',
          title: 'Primeira Descoberta!',
          description: 'Iniciou sua jornada no mundo do UX.',
          source: 'lesson_completed',
          achievedAt: '2026-07-17T08:00:00.000Z',
          relatedEntityId: 'lesson-ux-1',
        },
      ],
      dailyProgress: {
        lastActivityDate: new Date().toISOString(),
        currentStreak: 1,
        longestStreak: 1,
        xpGainedToday: 60,
        dailyTasksCompleted: ['watch_lesson', 'complete_lesson'],
        lastDailyReset: new Date().toISOString(),
      },
    }
  },
  {
    id: 'user-instructor',
    name: 'Prof. Marcos Paulo',
    email: 'marcos.paulo@escola.com',
    passwordHash: hashPassword(SEED_DEMO_PASSWORD, 'marcos.paulo@escola.com'),
    role: 'INSTRUCTOR',
    enrolledCourses: [],
    completedLessons: [],
    unlockedBadges: [],
    teacherNotes: []
  },
  {
    id: 'user-admin',
    name: 'Mariana Costa',
    email: 'mariana.admin@escola.com',
    passwordHash: hashPassword(SEED_DEMO_PASSWORD, 'mariana.admin@escola.com'),
    role: 'ADMIN',
    enrolledCourses: [],
    completedLessons: [],
    unlockedBadges: [],
    teacherNotes: []
  },
  {
    id: 'user-coordinator',
    name: 'Carla Mendes (Coordenação)',
    email: 'carla.coordenacao@escola.com',
    passwordHash: hashPassword(SEED_DEMO_PASSWORD, 'carla.coordenacao@escola.com'),
    role: 'COORDINATOR',
    enrolledCourses: [],
    completedLessons: [],
    unlockedBadges: [],
    teacherNotes: []
  },
  {
    id: 'user-maintenance',
    name: 'Carlos Santos (Suporte)',
    email: 'carlos.suporte@escola.com',
    passwordHash: hashPassword(SEED_DEMO_PASSWORD, 'carlos.suporte@escola.com'),
    role: 'MAINTENANCE',
    enrolledCourses: [],
    completedLessons: [],
    unlockedBadges: [],
    teacherNotes: []
  },
  {
    id: 'user-guardian-paulo',
    name: 'Paulo Silva (Pai)',
    email: 'paulo.silva@escola.com',
    passwordHash: hashPassword(SEED_DEMO_PASSWORD, 'paulo.silva@escola.com'),
    role: 'GUARDIAN',
    enrolledCourses: [],
    completedLessons: [],
    unlockedBadges: [],
    teacherNotes: [],
    phoneNumber: '(11) 98888-7777',
  },
  MASTER_USER,
];
