import type { User } from '../../types';
import { KEYS, writeJson } from '../storage';
import { removeUserInventory } from '../repositories/shop';
import { usersRepository } from '../repositories/users';
import { academicRepository } from '../repositories/academic';
import { guardiansRepository } from '../repositories/guardians';
import { surveysRepository } from '../repositories/surveys';
import { communicationRepository } from '../repositories/communication';
import { heroEventsRepository } from '../repositories/heroEvents';
import { missionsRepository } from '../repositories/missions';
import { removeJournalOf } from '../repositories/heroJournal';

export function addUser(user: User) {
  const users = usersRepository.getUsers();
  users.push(user);
  usersRepository.saveUsers(users);
  // Initialize empty academic record
  academicRepository.initAcademicRecord(user.id);
}

/**
 * Exclui a conta e os dados pessoais ligados a ela (vínculos com responsáveis, mensagens,
 * inventário, animações, entregas de missões, Diário do Herói, respostas de pesquisa). Frequência, notas e cobranças fazem parte da
 * escrituração escolar e financeira, que a escola precisa guardar por obrigação legal (LGPD,
 * art. 16, I), e ficam no histórico, com o nome do aluno.
 */
export function deleteUser(userId: string) {
  const users = usersRepository.getUsers();
  const user = users.find(u => u.id === userId);
  usersRepository.saveUsers(users.filter(u => u.id !== userId));
  if (user) academicRepository.closeAcademicRecord(user);
  guardiansRepository.saveGuardianLinks(guardiansRepository.getGuardianLinks().filter(l => l.guardianUserId !== userId && l.studentUserId !== userId));
  communicationRepository.saveDirectMessages(communicationRepository.getDirectMessages().filter(m => m.fromUserId !== userId && m.toUserId !== userId));
  writeJson(KEYS.HERO_EVENTS, heroEventsRepository.getHeroEvents().filter(e => e.studentId !== userId));
  writeJson(KEYS.FAMILY_SURVEY_RESPONSES, surveysRepository.getFamilySurveyResponses().filter(r => r.guardianId !== userId));
  missionsRepository.saveMissionSubmissions(missionsRepository.getMissionSubmissions().filter(s => s.studentId !== userId));
  removeJournalOf(userId);
  removeUserInventory(userId);
}
