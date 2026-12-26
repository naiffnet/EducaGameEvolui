import type { AuditLog, SystemConfig } from '../../types';

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hours ago
    userId: 'user-admin',
    userName: 'Mariana Costa',
    userRole: 'ADMIN',
    action: 'Inicialização do Sistema',
    details: 'Banco de dados simulado inicializado com dados semente padrão.',
    status: 'success',
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    userId: 'user-maintenance',
    userName: 'Carlos Santos',
    userRole: 'MAINTENANCE',
    action: 'Auditoria de Acessibilidade',
    details: 'Verificado suporte a temas escuro e alto contraste no carregamento de estilos.',
    status: 'success',
  }
];

export const INITIAL_CONFIG: SystemConfig = {
  maintenanceMode: false,
  allowStudentRegistration: true,
  systemVersion: '1.1.0-RPG-EVOLUTION',
  schoolName: 'Colégio Evoluir & Saber',
};
