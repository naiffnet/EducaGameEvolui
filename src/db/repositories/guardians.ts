import type { User, GuardianLink } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';
import { usersRepository } from './users';

const links = collection<GuardianLink>(KEYS.GUARDIAN_LINKS);

/** Vínculos entre responsáveis e alunos */
export const guardiansRepository = {
  getGuardianLinks: (): GuardianLink[] => links.list(),
  saveGuardianLinks: (list: GuardianLink[]) => links.save(list),

  getStudentsForGuardian(guardianUserId: string): User[] {
    const links = guardiansRepository.getGuardianLinks().filter(l => l.guardianUserId === guardianUserId);
    const studentIds = new Set(links.map(l => l.studentUserId));
    return usersRepository.getUsers().filter(u => studentIds.has(u.id));
  },

  getGuardiansForStudent(studentUserId: string): { guardian: User; relationship: string; linkId: string }[] {
    const links = guardiansRepository.getGuardianLinks().filter(l => l.studentUserId === studentUserId);
    const users = usersRepository.getUsers();
    return links
      .map(l => {
        const guardian = users.find(u => u.id === l.guardianUserId);
        return guardian ? { guardian, relationship: l.relationship, linkId: l.id } : null;
      })
      .filter((item): item is { guardian: User; relationship: string; linkId: string } => item !== null);
  },

  addGuardianLink(link: GuardianLink) {
    const links = guardiansRepository.getGuardianLinks();
    if (!links.some(l => l.guardianUserId === link.guardianUserId && l.studentUserId === link.studentUserId)) {
      links.push(link);
      guardiansRepository.saveGuardianLinks(links);
    }
  },

  removeGuardianLink: (linkId: string) => links.remove(linkId),

  /** Consentimento do responsável para o tratamento dos dados do aluno (LGPD, art. 14 §1º) */
  setGuardianConsent(guardianUserId: string, studentUserId: string, consent: boolean) {
    guardiansRepository.saveGuardianLinks(guardiansRepository.getGuardianLinks().map(l =>
      l.guardianUserId === guardianUserId && l.studentUserId === studentUserId
        ? { ...l, privacyConsentAt: consent ? new Date().toISOString() : undefined }
        : l));
  },
};
