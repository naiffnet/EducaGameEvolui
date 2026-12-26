import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { db } from '../../../db/database';
import type { ToolTrade, User } from '../../../types';
import { toolName } from '../../../engine/StudyTools';

interface TradeReviewProps {
  schoolClass: string;
  reviewer: User;
  users: User[];
  enabled: boolean;
}

/** Trocas que os dois colegas já aceitaram: o professor aprova ou não */
export function TradeReview({ schoolClass, reviewer, users, enabled }: TradeReviewProps) {
  const { refreshUser } = useAuth();
  const [message, setMessage] = useState('');
  const [skills] = useState(() => db.getSubjectSkills());
  const waiting = db.getToolTrades().filter(t => t.schoolClass === schoolClass && t.status === 'ACCEPTED');
  const nameOf = (id: string) => users.find(u => u.id === id)?.name ?? 'Aluno removido';

  // Relê as trocas mesmo quando a mensagem se repete
  const report = (text: string) => { setMessage(text); refreshUser(); };
  const approve = (t: ToolTrade) => report(db.approveToolTrade(t.id, reviewer.id)
    ? 'Troca feita. As duas ferramentas chegaram apagadas.'
    : 'Esta troca não é mais possível: um dos alunos já não tem a ferramenta ou já tem uma igual. Escolha "Não autorizar" para encerrar.');
  const refuse = (t: ToolTrade) => {
    db.saveToolTrade({ ...t, status: 'NOT_AUTHORIZED', reviewedBy: reviewer.id });
    report('Troca não autorizada. Cada um ficou com a sua ferramenta.');
  };

  return (
    <section className="card p-20" aria-labelledby="trade-review">
      <h2 id="trade-review" className="fs-18 text-main mt-0 mb-10">Trocas para aprovar</h2>
      {!enabled && <p className="fs-lg text-soft mt-0 mb-10">As trocas estão desligadas nesta escola. Quem liga é a gestão.</p>}
      <p role="status" className="fs-lg text-main m-0">{message}</p>
      {enabled && waiting.length === 0 && <p className="fs-lg text-soft m-0">Nenhuma troca esperando aprovação.</p>}
      <ul className="stack gap-12 p-0 m-0" style={{ listStyle: 'none' }}>
        {waiting.map(t => (
          <li key={t.id} className="p-12 bg-soft stack gap-10" style={{ borderRadius: 'var(--radius-md)' }}>
            <div className="fs-lg text-main">
              <span className="block"><strong>{nameOf(t.fromId)}</strong> dá: {toolName(t.offered.skillId, skills)}</span>
              <span className="block"><strong>{nameOf(t.toId)}</strong> dá: {toolName(t.given!.skillId, skills)}</span>
            </div>
            <div className="flex wrap gap-8">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => approve(t)}>Aprovar troca</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => refuse(t)}>Não autorizar</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
