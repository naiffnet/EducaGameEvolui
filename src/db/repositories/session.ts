import type { User } from '../../types';
import { KEYS } from '../storage';
import { store } from '../serverSync';
import { withEvolutionFields } from '../initialize';
import { usersRepository } from './users';
import { auditRepository } from './audit';

/** Conta em uso neste navegador */
export const sessionRepository = {
  getCurrentUserId(): string | null {
    return store.getItem(KEYS.CURRENT_USER_ID);
  },

  getCurrentUser(): User | null {
    const userId = sessionRepository.getCurrentUserId();
    if (!userId) return null;
    const users = usersRepository.getUsers();
    return users.find(u => u.id === userId) || null;
  },

  /** Conta em uso, com o personagem completo mesmo que seja de antes da evolução diária */
  getCurrentUserWithEvolution(): User | null {
    const user = sessionRepository.getCurrentUser();
    if (!user) return null;
    const migrated = withEvolutionFields(user);
    if (migrated !== user) usersRepository.updateUser(migrated);
    return migrated;
  },

  setCurrentUser(userId: string) {
    store.setItem(KEYS.CURRENT_USER_ID, userId);
    const user = usersRepository.getUsers().find(u => u.id === userId);
    if (user) {
      auditRepository.addLog(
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
};
