import type { FinanceEntry, Invoice, User } from '../types';
import { parseDate, toISODate } from '../lib/dates';

/**
 * Controle financeiro da escola: caixa do mês, contas a pagar e inadimplência. É gerencial: não emite
 * nota, não recebe pagamento e não substitui a contabilidade. Funções puras, sem banco.
 */
export const INCOME_CATEGORIES = ['Repasse público', 'Doações', 'Eventos', 'Matrículas e taxas', 'Outras receitas'];
export const EXPENSE_CATEGORIES = [
  'Pessoal', 'Aluguel e condomínio', 'Água, luz e internet', 'Material pedagógico', 'Alimentação escolar',
  'Manutenção', 'Serviços contratados', 'Impostos e taxas', 'Outras despesas',
];

const DAY = 24 * 60 * 60 * 1000;
/** Soma em centavos: 0,1 + 0,2 não vira 0,30000000000000004 */
const sum = (values: number[]) => values.reduce((n, v) => n + Math.round(v * 100), 0) / 100;
const sumOf = <T extends { amount: number }>(items: T[]) => sum(items.map(i => i.amount));
/** Mês (AAAA-MM) em que o dinheiro entrou ou saiu, no fuso de Brasília */
const paidMonth = (paidAt?: string) => (paidAt ? toISODate(parseDate(paidAt)).slice(0, 7) : '');

export interface MonthFlow {
  /** AAAA-MM */
  month: string;
  tuition: number;
  otherIncome: number;
  expenses: number;
  result: number;
}

/** O que entrou e saiu de verdade em um mês (só o que foi pago) */
export function monthFlow(invoices: Invoice[], entries: FinanceEntry[], month: string): MonthFlow {
  const tuition = sumOf(invoices.filter(i => i.status === 'PAID' && paidMonth(i.paidAt) === month));
  const paid = entries.filter(e => paidMonth(e.paidAt) === month);
  const otherIncome = sumOf(paid.filter(e => e.kind === 'IN'));
  const expenses = sumOf(paid.filter(e => e.kind === 'OUT'));
  return { month, tuition, otherIncome, expenses, result: sum([tuition, otherIncome, -expenses]) };
}

export const yearFlow = (invoices: Invoice[], entries: FinanceEntry[], year: number): MonthFlow[] =>
  Array.from({ length: 12 }, (_, i) => monthFlow(invoices, entries, `${year}-${String(i + 1).padStart(2, '0')}`));

/** Despesas pagas no ano, da maior para a menor */
export function expensesByCategory(entries: FinanceEntry[], year: number): { category: string; amount: number }[] {
  const paid = entries.filter(e => e.kind === 'OUT' && paidMonth(e.paidAt).startsWith(`${year}-`));
  return [...new Set(paid.map(e => e.category))]
    .map(category => ({ category, amount: sumOf(paid.filter(e => e.category === category)) }))
    .sort((a, b) => b.amount - a.amount);
}

export interface Debtor {
  studentId: string;
  amount: number;
  count: number;
  /** Dias de atraso da cobrança mais antiga */
  days: number;
}

/** Quem está em atraso, e quanto isso pesa sobre tudo o que já venceu (nunca é mostrado a outras famílias) */
export function delinquency(invoices: Invoice[], today = toISODate()) {
  const due = invoices.filter(i => i.dueDate < today);
  const late = due.filter(i => i.status !== 'PAID');
  const debtors: Debtor[] = [...new Set(late.map(i => i.studentId))].map(studentId => {
    const mine = late.filter(i => i.studentId === studentId);
    const oldest = mine.reduce((min, i) => (i.dueDate < min ? i.dueDate : min), today);
    return { studentId, amount: sumOf(mine), count: mine.length, days: Math.round((parseDate(today).getTime() - parseDate(oldest).getTime()) / DAY) };
  }).sort((a, b) => b.days - a.days || b.amount - a.amount);
  const amount = sumOf(late);
  const total = sumOf(due);
  return { debtors, amount, rate: total > 0 ? Math.round((amount / total) * 1000) / 10 : 0 };
}

/** Contas a pagar vencidas e as que vencem nos próximos dias */
export function billsToPay(entries: FinanceEntry[], today = toISODate(), days = 7) {
  const limit = toISODate(new Date(parseDate(today).getTime() + days * DAY));
  const open = entries.filter(e => e.kind === 'OUT' && !e.paidAt).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return { late: open.filter(e => e.dueDate < today), soon: open.filter(e => e.dueDate >= today && e.dueDate <= limit) };
}

/** O mesmo dia nos meses seguintes; dia 31 vira o último dia do mês mais curto */
export function addMonths(day: string, months: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const last = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
}

const monthLabel = (day: string) => {
  const text = parseDate(day).toLocaleDateString('pt-BR', { month: 'long' });
  return `${text[0].toUpperCase()}${text.slice(1)}/${day.slice(0, 4)}`;
};

/**
 * Cobranças de uma turma inteira, uma por aluno e por mês. Quem já tem cobrança com a mesma descrição
 * é pulado: repetir o lançamento não cobra duas vezes.
 */
export function classInvoices(
  students: User[],
  existing: Invoice[],
  plan: { schoolClass: string; description: string; amount: number; firstDueDate: string; months: number },
  makeId: () => string,
  now = new Date(),
): Invoice[] {
  const known = new Set(existing.map(i => `${i.studentId}|${i.description}`));
  const active = students.filter(s => s.role === 'STUDENT' && s.schoolClass === plan.schoolClass && !s.enrollmentStatus?.match(/TRANSFERRED|DROPPED_OUT/) && s.leftAfterSchoolYear === undefined);
  return Array.from({ length: plan.months }, (_, m) => addMonths(plan.firstDueDate, m)).flatMap(dueDate => {
    const description = `${plan.description} ${monthLabel(dueDate)}`;
    return active.filter(s => !known.has(`${s.id}|${description}`)).map((s): Invoice => ({
      id: makeId(), studentId: s.id, studentName: s.name, description, amount: plan.amount, dueDate, status: 'PENDING', createdAt: now.toISOString(),
    }));
  });
}
