import { useState } from 'react';
import { FileDown } from 'lucide-react';
import type { FinanceEntry, Invoice } from '../../../types';
import { delinquency, expensesByCategory, monthFlow, yearFlow } from '../../../engine/SchoolFinance';
import { toCsv } from '../../../engine/AcademicResult';
import { downloadCsv } from '../../../lib/download';
import { parseDate, toISODate } from '../../../lib/dates';
import { brl } from '../../../lib/money';

const monthName = (month: string, size: 'long' | 'short') => parseDate(`${month}-01`).toLocaleDateString('pt-BR', { month: size }).replace('.', '');

/** Caixa do mês e do ano: o que entrou, o que saiu e o que sobrou */
export function FinanceOverview({ invoices, entries }: { invoices: Invoice[]; entries: FinanceEntry[] }) {
  const today = toISODate();
  const thisYear = Number(today.slice(0, 4));
  const [year, setYear] = useState(thisYear);
  const month = monthFlow(invoices, entries, today.slice(0, 7));
  const late = delinquency(invoices, today);
  const flow = yearFlow(invoices, entries, year);
  const categories = expensesByCategory(entries, year);
  const top = Math.max(1, ...flow.flatMap(f => [f.tuition + f.otherIncome, f.expenses]));
  const total = (pick: (f: (typeof flow)[number]) => number) => flow.reduce((n, f) => n + pick(f), 0);

  const exportYear = () => downloadCsv(`fluxo-de-caixa-${year}.csv`, toCsv([
    ['Mês', 'Mensalidades recebidas', 'Outras receitas', 'Despesas pagas', 'Resultado'],
    ...flow.map(f => [f.month, f.tuition, f.otherIncome, f.expenses, f.result]),
  ]));

  return (
    <>
      <div className="mg-kpis">
        <div className="card mg-kpi"><span>Entrou em {monthName(month.month, 'long')}</span><strong>{brl(month.tuition + month.otherIncome)}</strong><small>Mensalidades e outras receitas</small></div>
        <div className="card mg-kpi"><span>Saiu em {monthName(month.month, 'long')}</span><strong>{brl(month.expenses)}</strong><small>Despesas pagas</small></div>
        <div className="card mg-kpi"><span>Resultado do mês</span><strong className={month.result < 0 ? 'mg-bad' : 'mg-good'}>{brl(month.result)}</strong><small>Entradas menos saídas</small></div>
        <div className="card mg-kpi"><span>Inadimplência</span><strong className={late.rate > 0 ? 'mg-bad' : 'mg-good'}>{String(late.rate).replace('.', ',')}%</strong><small>{brl(late.amount)} em atraso</small></div>
      </div>

      <section className="card mg-section" aria-labelledby="fin-flow">
        <div className="mg-head">
          <h3 id="fin-flow">Fluxo de caixa de {year}</h3>
          <div className="row gap-8 wrap">
            <select aria-label="Ano" className="form-select" style={{ width: 'auto' }} value={year} onChange={e => setYear(Number(e.target.value))}>
              {[thisYear + 1, thisYear, thisYear - 1, thisYear - 2].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <button type="button" className="btn btn-secondary btn-sm" onClick={exportYear}><FileDown size={14} /> Exportar CSV</button>
          </div>
        </div>
        <p className="mg-legend"><i className="mg-in" /> Entradas <i className="mg-out" /> Saídas</p>
        <div className="mg-chart" aria-hidden="true">
          {flow.map(f => (
            <div key={f.month}>
              <span className="mg-bars">
                <i className="mg-in" style={{ height: `${((f.tuition + f.otherIncome) / top) * 100}%` }} />
                <i className="mg-out" style={{ height: `${(f.expenses / top) * 100}%` }} />
              </span>
              <small>{monthName(f.month, 'short')}</small>
            </div>
          ))}
        </div>
        <div className="scroll-x">
          <table className="mg-table">
            <thead><tr><th scope="col">Mês</th><th scope="col">Mensalidades</th><th scope="col">Outras receitas</th><th scope="col">Despesas</th><th scope="col">Resultado</th></tr></thead>
            <tbody>
              {flow.filter(f => f.tuition || f.otherIncome || f.expenses).map(f => (
                <tr key={f.month}><th scope="row">{monthName(f.month, 'long')}</th><td>{brl(f.tuition)}</td><td>{brl(f.otherIncome)}</td><td>{brl(f.expenses)}</td><td className={f.result < 0 ? 'mg-bad' : 'mg-good'}>{brl(f.result)}</td></tr>
              ))}
              <tr className="mg-total"><th scope="row">Ano</th><td>{brl(total(f => f.tuition))}</td><td>{brl(total(f => f.otherIncome))}</td><td>{brl(total(f => f.expenses))}</td><td>{brl(total(f => f.result))}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="card mg-section" aria-labelledby="fin-cat">
          <h3 id="fin-cat">Para onde foi o dinheiro em {year}</h3>
          <ul className="mg-share">
            {categories.map(c => (
              <li key={c.category}><span>{c.category}</span><i style={{ width: `${(c.amount / categories[0].amount) * 100}%` }} /><strong>{brl(c.amount)}</strong></li>
            ))}
          </ul>
        </section>
      )}
      <p className="fs-12 text-soft">Conta o que foi pago, no mês do pagamento. É um controle gerencial: não substitui a contabilidade nem emite nota fiscal.</p>
    </>
  );
}
