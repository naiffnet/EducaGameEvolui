import React, { useState } from 'react';
import { CheckCircle2, FileDown, Plus, Trash2 } from 'lucide-react';
import { db } from '../../../db/database';
import type { FinanceEntry } from '../../../types';
import { useSystem } from '../../../context/SystemContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, addMonths } from '../../../engine/SchoolFinance';
import { toCsv } from '../../../engine/AcademicResult';
import { EmptyState } from '../../../components/ui/EmptyState';
import { downloadCsv } from '../../../lib/download';
import { formatDate, toISODate } from '../../../lib/dates';
import { newId } from '../../../lib/ids';
import { brl } from '../../../lib/money';

const EMPTY = { kind: 'OUT' as FinanceEntry['kind'], description: '', category: EXPENSE_CATEGORIES[0], party: '', amount: '', dueDate: toISODate(), months: 1 };
const categoriesOf = (kind: FinanceEntry['kind']) => (kind === 'IN' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES);

/** Contas a pagar e outras receitas (repasse, doação, evento) */
export function EntriesPanel({ entries, onChange }: { entries: FinanceEntry[]; onChange: () => void }) {
  const { addLog } = useSystem();
  const [draft, setDraft] = useState(EMPTY);
  const [filter, setFilter] = useState<'OPEN' | 'PAID' | 'ALL'>('OPEN');
  const set = (changes: Partial<typeof draft>) => setDraft(d => ({ ...d, ...changes }));
  const today = toISODate();

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(draft.amount);
    if (!draft.description.trim() || !(amount > 0)) return;
    for (let m = 0; m < draft.months; m++) {
      db.saveFinanceEntry({
        id: newId('fin'), kind: draft.kind, description: draft.description.trim(), category: draft.category,
        party: draft.party.trim() || undefined, amount, dueDate: addMonths(draft.dueDate, m), createdAt: new Date().toISOString(),
      });
    }
    addLog('Lançamento Financeiro', `${draft.kind === 'IN' ? 'Receita' : 'Despesa'} "${draft.description.trim()}" de ${brl(amount)}${draft.months > 1 ? ` em ${draft.months} meses` : ''}.`);
    set({ description: '', party: '', amount: '', months: 1 });
    onChange();
  };

  const settle = (entry: FinanceEntry) => {
    db.saveFinanceEntry({ ...entry, paidAt: entry.paidAt ? undefined : new Date().toISOString() });
    addLog('Baixa Financeira', `"${entry.description}" (${brl(entry.amount)}) ${entry.paidAt ? 'voltou a ficar em aberto' : 'confirmado'}.`);
    onChange();
  };

  const remove = (entry: FinanceEntry) => {
    if (!window.confirm(`Excluir "${entry.description}" de ${brl(entry.amount)}?`)) return;
    db.deleteFinanceEntry(entry.id);
    addLog('Exclusão Financeira', `"${entry.description}" (${brl(entry.amount)}) excluído.`, 'warning');
    onChange();
  };

  const rows = entries.filter(e => filter === 'ALL' || (filter === 'PAID') === !!e.paidAt).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const exportRows = () => downloadCsv(`contas-${today}.csv`, toCsv([
    ['Tipo', 'Descrição', 'Categoria', 'Fornecedor ou origem', 'Vencimento', 'Pago em', 'Valor'],
    ...rows.map(e => [e.kind === 'IN' ? 'Receita' : 'Despesa', e.description, e.category, e.party, e.dueDate, e.paidAt && toISODate(new Date(e.paidAt)), e.amount]),
  ]));

  return (
    <>
      <form className="card mg-section" onSubmit={create}>
        <h3>Lançar conta ou receita</h3>
        <div className="mg-form">
          <label>Tipo
            <select className="form-select" value={draft.kind} onChange={e => { const kind = e.target.value as FinanceEntry['kind']; set({ kind, category: categoriesOf(kind)[0] }); }}>
              <option value="OUT">Despesa</option><option value="IN">Receita</option>
            </select>
          </label>
          <label>Categoria
            <select className="form-select" value={draft.category} onChange={e => set({ category: e.target.value })}>
              {categoriesOf(draft.kind).map(c => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Descrição<input className="form-input" required maxLength={120} value={draft.description} onChange={e => set({ description: e.target.value })} placeholder={draft.kind === 'IN' ? 'Ex.: PDDE, 1ª parcela' : 'Ex.: Conta de luz'} /></label>
          <label>{draft.kind === 'IN' ? 'Origem' : 'Fornecedor'} (opcional)<input className="form-input" maxLength={120} value={draft.party} onChange={e => set({ party: e.target.value })} /></label>
          <label>Valor (R$)<input className="form-input" type="number" step="0.01" min="0.01" required value={draft.amount} onChange={e => set({ amount: e.target.value })} /></label>
          <label>Vencimento<input className="form-input" type="date" required value={draft.dueDate} onChange={e => set({ dueDate: e.target.value })} /></label>
          <label>Repetir
            <select className="form-select" value={draft.months} onChange={e => set({ months: Number(e.target.value) })}>
              <option value={1}>Só uma vez</option>{[2, 3, 6, 10, 12].map(m => <option key={m} value={m}>Por {m} meses</option>)}
            </select>
          </label>
        </div>
        <button type="submit" className="btn btn-primary btn-sm"><Plus size={15} /> Lançar</button>
      </form>

      <section className="card mg-section" aria-labelledby="fin-entries">
        <div className="mg-head">
          <h3 id="fin-entries">Contas e receitas</h3>
          <div className="row gap-8 wrap">
            <select aria-label="Situação" className="form-select" style={{ width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value as typeof filter)}>
              <option value="OPEN">Em aberto</option><option value="PAID">Pagas e recebidas</option><option value="ALL">Todas</option>
            </select>
            <button type="button" className="btn btn-secondary btn-sm" onClick={exportRows} disabled={!rows.length}><FileDown size={14} /> Exportar CSV</button>
          </div>
        </div>
        {rows.length === 0 ? <EmptyState>Nenhum lançamento nesta situação.</EmptyState> : (
          <div className="scroll-x">
            <table className="mg-table mg-list">
              <thead><tr><th scope="col">Descrição</th><th scope="col">Categoria</th><th scope="col">Vencimento</th><th scope="col">Valor</th><th scope="col">Situação</th><th scope="col">Ações</th></tr></thead>
              <tbody>
                {rows.map(e => (
                  <tr key={e.id}>
                    <th scope="row">{e.description}{e.party && <small>{e.party}</small>}</th>
                    <td>{e.category}</td>
                    <td>{formatDate(e.dueDate)}</td>
                    <td className={e.kind === 'IN' ? 'mg-good' : undefined}>{e.kind === 'IN' ? '+ ' : ''}{brl(e.amount)}</td>
                    <td>{e.paidAt ? (e.kind === 'IN' ? 'Recebida' : 'Paga') : e.dueDate < today ? <strong className="mg-bad">Vencida</strong> : 'Em aberto'}</td>
                    <td><div className="flex gap-6">
                      <button type="button" className="btn btn-secondary btn-xs" onClick={() => settle(e)}>{e.paidAt ? 'Reabrir' : <><CheckCircle2 size={13} /> Dar baixa</>}</button>
                      <button type="button" className="btn btn-secondary btn-xs" aria-label={`Excluir ${e.description}`} onClick={() => remove(e)}><Trash2 size={13} /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
