import type { ClassElection, User } from '../../types';
import { docOf, itemsOf, ruleFor } from '../../engine/AccessRules';
import { OWNED_BY_STUDENT, isOwnedBy } from '../../engine/GameAccessRules';
import { KEYS, readJson, writeJson } from '../storage';
import { withoutCandidates } from '../../engine/ClassElection';
import { moveMember } from '../../engine/Guilds';
import { guildsRepository } from '../repositories/guilds';
import { usersRepository } from '../repositories/users';
import { academicRepository } from '../repositories/academic';
import { guardiansRepository } from '../repositories/guardians';
import { surveysRepository } from '../repositories/surveys';
import { communicationRepository } from '../repositories/communication';

export function addUser(user: User) {
  const users = usersRepository.getUsers();
  users.push(user);
  usersRepository.saveUsers(users);
  // Initialize empty academic record
  academicRepository.initAcademicRecord(user.id);
}

/**
 * Exclui a conta e os dados pessoais ligados a ela (vínculos com responsáveis, mensagens, respostas de
 * pesquisa e tudo em OWNED_BY_STUDENT). Frequência, notas e cobranças fazem parte da escrituração escolar e financeira, que a escola precisa guardar por obrigação legal (LGPD,
 * art. 16, I), e ficam no histórico, com o nome do aluno.
 */
export function deleteUser(userId: string) {
  const users = usersRepository.getUsers();
  const user = users.find(u => u.id === userId);
  usersRepository.saveUsers(users.filter(u => u.id !== userId));
  if (user) academicRepository.closeAcademicRecord(user);
  guardiansRepository.saveGuardianLinks(guardiansRepository.getGuardianLinks().filter(l => l.guardianUserId !== userId && l.studentUserId !== userId));
  communicationRepository.saveDirectMessages(communicationRepository.getDirectMessages().filter(m => m.fromUserId !== userId && m.toUserId !== userId));
  writeJson(KEYS.FAMILY_SURVEY_RESPONSES, surveysRepository.getFamilySurveyResponses().filter(r => r.guardianId !== userId));
  guildsRepository.saveGuilds(moveMember(guildsRepository.getGuilds(), userId, null));
  const gone = new Set([userId]);
  writeJson(KEYS.CLASS_ELECTIONS, withoutCandidates(readJson<ClassElection[]>(KEYS.CLASS_ELECTIONS, []), gone));
  for (const key of OWNED_BY_STUDENT) {
    const rule = ruleFor(key)!;
    writeJson(key, docOf(rule, itemsOf(rule, readJson<unknown>(key, null)).filter(i => !isOwnedBy(key, i, gone))));
  }
}
