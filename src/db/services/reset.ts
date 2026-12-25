import { SERVER_MODE } from '../serverSync';
import { initializeDB } from '../initialize';
import { auditRepository } from '../repositories/audit';
import { sessionRepository } from '../repositories/session';

export function resetDB() {
  // Com servidor, restaurar a semente apagaria os dados da escola: não é feito pelo app
  if (SERVER_MODE) return;
  initializeDB(true);
  const currentUser = sessionRepository.getCurrentUser();
  if (currentUser) {
    auditRepository.addLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      'Restauração de Sistema',
      'Banco de dados restaurado com sucesso para as configurações originais de fábrica.',
      'warning'
    );
  }
}
