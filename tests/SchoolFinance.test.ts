import { describe, expect, it } from 'vitest';
import type { FinanceEntry, Invoice } from '../src/types';
import { addMonths, billsToPay, classInvoices, delinquency, expensesByCategory, monthFlow, yearFlow } from '../src/engine/SchoolFinance';
import { buildManagerAlerts } from '../src/engine/ManagerAlerts';
import { makeStudent } from './fixtures';

const inv = (id: string, extra: Partial<Invoice>): Invoice => ({ id, studentId: 's1', description: id, amount: 100, dueDate: '2026-03-10', status: 'PENDING', createdAt: '2026-01-01T00:00:00Z', ...extra });
const entry = (id: string, extra: Partial<FinanceEntry>): FinanceEntry => ({ id, kind: 'OUT', description: id, category: 'Manutenção', amount: 50, dueDate: '2026-03-10', createdAt: '2026-01-01T00:00:00Z', ...extra });

describe('Caixa', () => {
  it('conta só o que foi pago, no mês do pagamento em Brasília, sem erro de centavos', () => {
    const invoices = [
      inv('a', { status: 'PAID', amount: 0.1, paidAt: '2026-03-05T12:00:00Z' }),
      inv('b', { status: 'PAID', amount: 0.2, paidAt: '2026-04-01T01:00:00Z' }), // ainda é 31 de março em Brasília
      inv('c', {}),
    ];
    const entries = [entry('luz', { paidAt: '2026-03-09T12:00:00Z' }), entry('aberta', {}), entry('pdde', { kind: 'IN', amount: 200, paidAt: '2026-03-02T12:00:00Z' })];
    expect(monthFlow(invoices, entries, '2026-03')).toEqual({ month: '2026-03', tuition: 0.3, otherIncome: 200, expenses: 50, result: 150.3 });
    expect(yearFlow(invoices, entries, 2026)).toHaveLength(12);
    expect(yearFlow(invoices, entries, 2025).every(f => f.result === 0)).toBe(true);
    expect(expensesByCategory([...entries, entry('folha', { category: 'Pessoal', amount: 900, paidAt: '2026-02-05T12:00:00Z' })], 2026))
      .toEqual([{ category: 'Pessoal', amount: 900 }, { category: 'Manutenção', amount: 50 }]);
  });

  it('separa contas vencidas das que vencem em até 7 dias', () => {
    const entries = [entry('ontem', { dueDate: '2026-03-09' }), entry('hoje', {}), entry('sete', { dueDate: '2026-03-17' }), entry('oito', { dueDate: '2026-03-18' }), entry('receita', { kind: 'IN', dueDate: '2026-03-01' })];
    const { late, soon } = billsToPay(entries, '2026-03-10');
    expect(late.map(e => e.id)).toEqual(['ontem']);
    expect(soon.map(e => e.id)).toEqual(['hoje', 'sete']);
  });
});

describe('Mensalidades', () => {
  it('a inadimplência é o atraso sobre tudo o que já venceu; o que vence hoje ainda não conta', () => {
    const invoices = [inv('paga', { status: 'PAID', amount: 300 }), inv('atrasada', { amount: 100 }), inv('hoje', { dueDate: '2026-03-20' })];
    expect(delinquency(invoices, '2026-03-20')).toEqual({ amount: 100, rate: 25, debtors: [{ studentId: 's1', amount: 100, count: 1, days: 10 }] });
    expect(delinquency([], '2026-03-20')).toEqual({ amount: 0, rate: 0, debtors: [] });
  });

  it('o dia 31 vira o último dia dos meses mais curtos e a virada do ano funciona', () => {
    expect([1, 2, 3, 12].map(m => addMonths('2027-12-31', m))).toEqual(['2028-01-31', '2028-02-29', '2028-03-31', '2028-12-31']);
  });

  it('lança para a turma, pula quem saiu e não cobra duas vezes', () => {
    const students = [
      makeStudent({ id: 's1', schoolClass: '9º Ano A' }), makeStudent({ id: 's2', schoolClass: '9º Ano A' }),
      makeStudent({ id: 's3', schoolClass: '9º Ano B' }), makeStudent({ id: 's4', schoolClass: '9º Ano A', enrollmentStatus: 'TRANSFERRED' }),
    ];
    let n = 0;
    const plan = { schoolClass: '9º Ano A', description: 'Mensalidade', amount: 450, firstDueDate: '2027-02-10', months: 2 };
    const first = classInvoices(students, [], plan, () => `i${n++}`);
    expect(first.map(i => [i.studentId, i.description])).toEqual([
      ['s1', 'Mensalidade Fevereiro/2027'], ['s2', 'Mensalidade Fevereiro/2027'], ['s1', 'Mensalidade Março/2027'], ['s2', 'Mensalidade Março/2027'],
    ]);
    expect(classInvoices(students, first, plan, () => 'x')).toEqual([]);
    expect(classInvoices(students, first, { ...plan, months: 3 }, () => 'x')).toHaveLength(2);
  });
});

it('o Painel do Gestor mostra primeiro o que é urgente e esconde o que está em dia', () => {
  const zero = { urgentReports: 0, openReports: 0, newAbsenceAlerts: 0, openCases: 0, lateBills: 0, soonBills: 0, debtors: 0, pendingAppointments: 0 };
  expect(buildManagerAlerts(zero)).toEqual([]);
  const alerts = buildManagerAlerts({ ...zero, debtors: 2, urgentReports: 1, openReports: 1 });
  expect(alerts.map(a => [a.id, a.level])).toEqual([['urgent', 'HIGH'], ['debtors', 'MEDIUM']]);
  expect(alerts[0].text).toBe('1 relato urgente na ouvidoria');
});
