import type { User, Announcement, DirectMessage } from '../../types';
import { newId } from '../../lib/ids';
import { collection } from '../collection';
import { KEYS } from '../storage';
import { guardiansRepository } from './guardians';

const announcements = collection<Announcement>(KEYS.ANNOUNCEMENTS);
const messages = collection<DirectMessage>(KEYS.DIRECT_MESSAGES);

/** Mural de avisos e mensagens diretas */
export const communicationRepository = {
  getAnnouncements: (): Announcement[] => announcements.list(),
  saveAnnouncements: (list: Announcement[]) => announcements.save(list),
  addAnnouncement: (announcement: Announcement) => announcements.insert(announcement, 'start'),
  deleteAnnouncement: (id: string) => announcements.remove(id),

  /** Regra G1: Filtra avisos por audiência (Escola toda ou Turma do Aluno/Responsável) */
  getAnnouncementsForUser(user: User): Announcement[] {
    const all = communicationRepository.getAnnouncements();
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
      const students = guardiansRepository.getStudentsForGuardian(user.id);
      const studentClasses = new Set(students.map(s => s.schoolClass).filter(Boolean));
      return all.filter(a =>
        a.audience === 'SCHOOL' ||
        (typeof a.audience === 'object' && studentClasses.has(a.audience.schoolClass))
      );
    }

    return all.filter(a => a.audience === 'SCHOOL');
  },

  getDirectMessages: (): DirectMessage[] => messages.list(),
  saveDirectMessages: (list: DirectMessage[]) => messages.save(list),

  sendDirectMessage(fromUser: User, toUser: User, body: string, studentId?: string): DirectMessage {
    const list = communicationRepository.getDirectMessages();
    const newMsg: DirectMessage = {
      id: newId('msg'),
      fromUserId: fromUser.id,
      fromUserName: fromUser.name,
      toUserId: toUser.id,
      toUserName: toUser.name,
      studentId,
      body,
      createdAt: new Date().toISOString(),
    };
    list.push(newMsg);
    communicationRepository.saveDirectMessages(list);
    return newMsg;
  },

  getDirectMessagesForUser(userId: string): DirectMessage[] {
    const all = communicationRepository.getDirectMessages();
    return all.filter(m => m.fromUserId === userId || m.toUserId === userId);
  },
};
