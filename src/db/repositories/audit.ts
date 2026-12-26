import type { UserRole, AuditLog } from '../../types';
import { newId } from '../../lib/ids';
import { collection } from '../collection';
import { KEYS, writeJson } from '../storage';

const auditLogs = collection<AuditLog>(KEYS.LOGS);

/** Registro de auditoria */
export const auditRepository = {
  /** Do mais novo para o mais antigo */
  getLogs: (): AuditLog[] => auditLogs.list().sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),

  addLog(userId: string, userName: string, role: string, action: string, details: string, status: 'success' | 'warning' | 'error' = 'success') {
    const logs = auditRepository.getLogs();
    const newLog: AuditLog = {
      id: newId('log'),
      timestamp: new Date().toISOString(),
      userId,
      userName,
      userRole: role as UserRole,
      action,
      details,
      status,
    };
    logs.push(newLog);
    writeJson(KEYS.LOGS, logs);
  },

  clearLogs: () => auditLogs.save([]),
};
