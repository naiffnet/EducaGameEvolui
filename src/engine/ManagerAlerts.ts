import type { TabId } from '../config/tabs';

/** O que pede uma decisão da gestão hoje, do mais urgente para o menos. Função pura, sem banco. */
export interface ManagerNumbers {
  urgentReports: number;
  openReports: number;
  newAbsenceAlerts: number;
  openCases: number;
  lateBills: number;
  soonBills: number;
  debtors: number;
  pendingAppointments: number;
}

export interface ManagerAlert {
  id: string;
  tab: TabId;
  level: 'HIGH' | 'MEDIUM';
  text: string;
}

const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export function buildManagerAlerts(d: ManagerNumbers): ManagerAlert[] {
  const others = d.openReports - d.urgentReports;
  const all: (ManagerAlert & { count: number })[] = [
    { id: 'urgent', count: d.urgentReports, tab: 'support-center', level: 'HIGH', text: n(d.urgentReports, 'relato urgente na ouvidoria', 'relatos urgentes na ouvidoria') },
    { id: 'absence', count: d.newAbsenceAlerts, tab: 'attendance-follow-up', level: 'HIGH', text: n(d.newAbsenceAlerts, 'aluno com faltas em alerta e sem acompanhamento', 'alunos com faltas em alerta e sem acompanhamento') },
    { id: 'late-bills', count: d.lateBills, tab: 'financial', level: 'HIGH', text: n(d.lateBills, 'conta a pagar vencida', 'contas a pagar vencidas') },
    { id: 'reports', count: others, tab: 'support-center', level: 'MEDIUM', text: n(others, 'relato da ouvidoria sem conclusão', 'relatos da ouvidoria sem conclusão') },
    { id: 'cases', count: d.openCases, tab: 'attendance-follow-up', level: 'MEDIUM', text: n(d.openCases, 'caso de busca ativa em andamento', 'casos de busca ativa em andamento') },
    { id: 'soon-bills', count: d.soonBills, tab: 'financial', level: 'MEDIUM', text: n(d.soonBills, 'conta vence nos próximos 7 dias', 'contas vencem nos próximos 7 dias') },
    { id: 'debtors', count: d.debtors, tab: 'financial', level: 'MEDIUM', text: n(d.debtors, 'aluno com mensalidade em atraso', 'alunos com mensalidade em atraso') },
    { id: 'appointments', count: d.pendingAppointments, tab: 'support-center', level: 'MEDIUM', text: n(d.pendingAppointments, 'pedido de atendimento sem resposta', 'pedidos de atendimento sem resposta') },
  ];
  return all.filter(a => a.count > 0).map(({ id, tab, level, text }) => ({ id, tab, level, text }));
}
