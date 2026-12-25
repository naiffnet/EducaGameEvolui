import type { GuardianLink } from '../../types';

export const INITIAL_GUARDIAN_LINKS: GuardianLink[] = [
  {
    id: 'link-1',
    guardianUserId: 'user-guardian-paulo',
    studentUserId: 'user-student', // Ana Silva
    relationship: 'Pai',
    createdAt: '2026-07-20T10:00:00.000Z',
  },
  {
    id: 'link-2',
    guardianUserId: 'user-guardian-paulo',
    studentUserId: 'user-student-pedro', // Pedro Alves
    relationship: 'Pai',
    createdAt: '2026-07-20T10:00:00.000Z',
  }
];
