import { useState } from 'react';
import { FileDown, Send } from 'lucide-react';
import { db } from '../../../db/database';
import type { Invoice, User } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { delinquency, type Debtor } from '../../../engine/SchoolFinance';
import { toCsv } from '../../../engine/AcademicResult';
import { EmptyState } from '../../../components/ui/EmptyState';
import { downloadCsv } from '../../../lib/download';
import { toISODate } from '../../../lib/dates';
import { brl } from '../../../lib/money';

/** Mensalidades em atraso, com aviso reservado à família. O aluno nunca é cobrado nem exposto */
export function DelinquencyPanel({ invoices, students }: { invoices: Invoice[]; students: User[] }) {
  const { currentUser } = useAuth();
  const { config, addLog } = useSystem();
  const [sent, setSent] = useState<Record<string, string>>({});
  const { debtors, amount, rate } = delinquency(invoices);
  const nameOf = (id: string) => students.find(s => s.id === id)?.name ?? invoices.find(i => i.studentId === id)?.studentName ?? 'Conta excluída';
  const classOf = (id: string) => students.find(s => s.id === id)?.schoolClass ?? '—';

  const notify = (d: Debtor) => {
    if (!currentUser) return;
    const student = students.find(s => s.id === d.studentId);
    const guardians = student ? db.getGuardiansForStudent(student.id) : [];
    if (!guardians.length) return setSent(s => ({ ...s, [d.studentId]: 'Nenhum responsável ligado a este aluno' }));
    if (!window.confirm(`Enviar uma mensagem reservada para ${guardians.map(g => g.guardian.name).join(' e ')}?`)) return;
    const text = `Olá! Consta em aberto ${d.count === 1 ? 'uma cobrança' : `${d.count} cobranças`} de ${student!.name}, no total de ${brl(d.amount)}. Se já pagou, desconsidere e nos avise. Se precisar conversar sobre prazos, responda por aqui. ${config.schoolName ?? ''}`.trim();
    for (const g of guardians) db.sendDirectMessage(currentUser, g.guardian, text, d.studentId);
    addLog('Aviso de Cobrança', `Mensagem enviada à família de ${student!.name}.`);
    setSent(s => ({ ...s, [d.studentId]: 'Mensagem enviada' }));
  };

  const exportRows = () => {
    downloadCsv(`mensalidades-em-atraso-${toISODate()}.csv`, toCsv([
      ['Aluno', 'Turma', 'Cobranças em atraso', 'Dias de atraso', 'Valor'],
      ...debtors.map(d => [nameOf(d.studentId), classOf(d.studentId), d.count, d.days, d.amount]),
    ]));
    addLog('Exportação', 'Mensalidades em atraso exportadas em CSV (contém dados pessoais).', 'warning');
  };

  return (
    <section className="card mg-section" aria-labelledby="fin-late">
      <div className="mg-head">
        <div>
          <h3 id="fin-late">Mensalidades em atraso</h3>
          <p className="m-0 fs-13 text-soft">{brl(amount)} em atraso, {String(rate).replace('.', ',')}% de tudo o que já venceu.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={exportRows} disabled={!debtors.length}><FileDown size={14} /> Exportar CSV</button>
      </div>
      {debtors.length === 0 ? <EmptyState>Nenhuma mensalidade em atraso.</EmptyState> : (
        <div className="scroll-x">
          <table className="mg-table mg-list">
            <thead><tr><th scope="col">Aluno</th><th scope="col">Turma</th><th scope="col">Cobranças</th><th scope="col">Atraso</th><th scope="col">Valor</th><th scope="col">Aviso à família</th></tr></thead>
            <tbody>
              {debtors.map(d => (
                <tr key={d.studentId}>
                  <th scope="row">{nameOf(d.studentId)}</th><td>{classOf(d.studentId)}</td><td>{d.count}</td><td>{d.days} {d.days === 1 ? 'dia' : 'dias'}</td><td>{brl(d.amount)}</td>
                  <td>{sent[d.studentId] ? <span role="status">{sent[d.studentId]}</span> : <button type="button" className="btn btn-secondary btn-xs" onClick={() => notify(d)}><Send size={13} /> Enviar mensagem</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="fs-12 text-soft mb-0">A inadimplência não muda nada no acesso, nas notas nem no herói do aluno, e ele não recebe este aviso.</p>
    </section>
  );
}
