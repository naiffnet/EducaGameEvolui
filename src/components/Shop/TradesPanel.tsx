import { useState, type FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../db/database';
import type { SubjectSkill, ToolTrade, TradedTool } from '../../types';
import { TRADE_STATUS, isOpenTrade, tradeBlock } from '../../engine/ToolTrades';
import { studentsOfClass } from '../../engine/LearningMilestones';
import { toolName, toolSkills } from '../../engine/StudyTools';
import { newId } from '../../lib/ids';
import type { ShopPanelProps } from './index';

const byName = <T extends { name: string }>(list: T[]) => [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

/** Trocas com colegas da turma: uma ferramenta por outra, com o aceite do colega e a aprovação do professor */
export function TradesPanel({ user, onChange }: ShopPanelProps) {
  const { allUsers } = useAuth();
  const [skills] = useState(() => db.getSubjectSkills());
  const [toolId, setToolId] = useState('');
  const [toId, setToId] = useState('');
  const { tools = [] } = db.getUserInventory(user.id);
  const trades = db.getToolTrades();
  const classmates = byName(studentsOfClass(allUsers, user.schoolClass).filter(u => u.id !== user.id));
  const nameOf = (id: string) => allUsers.find(u => u.id === id)?.name ?? 'Colega';
  const received = trades.filter(t => t.toId === user.id && t.status === 'PROPOSED');
  const others = trades.filter(t => (t.fromId === user.id || t.toId === user.id) && !received.includes(t)).reverse().slice(0, 10);

  const offered = tools.find(t => t.id === toolId) ?? tools[0];
  const colleague = classmates.find(c => c.id === toId) ?? classmates[0];
  const block = colleague && tradeBlock(user.id, colleague.id, trades, new Date());

  const propose = (e: FormEvent) => {
    e.preventDefault();
    if (!offered || !colleague || block) return;
    db.saveToolTrade({
      id: newId('trade'), schoolClass: user.schoolClass!, fromId: user.id, toId: colleague.id,
      offered: { id: offered.id, skillId: offered.skillId },
      wantedSkillIds: toolSkills(user, db.getTrainingQuestions(), skills).map(s => s.id).filter(id => !tools.some(t => t.skillId === id)),
      status: 'PROPOSED', createdAt: new Date().toISOString(),
    });
    onChange(`Pedido enviado para ${colleague.name}.`);
  };
  const answer = (trade: ToolTrade, status: 'ACCEPTED' | 'DECLINED' | 'CANCELLED', message: string, given?: TradedTool) => {
    db.saveToolTrade({ ...trade, status, answeredAt: new Date().toISOString(), ...(given && { given }) });
    onChange(message);
  };

  return (
    <div className="stack gap-20">
      <p className="fs-lg text-soft m-0">Troque uma ferramenta por outra com um colega da sua turma. Seu professor confere antes. A ferramenta chega apagada: responda às perguntas para acendê-la. Ninguém é obrigado a trocar.</p>

      {received.length > 0 && (
        <section aria-labelledby="trades-received">
          <h2 id="trades-received" className="fs-18 text-main mt-0 mb-10">Pedidos para você</h2>
          <ul className="stack gap-12 p-0 m-0" style={{ listStyle: 'none' }}>
            {received.map(t => (
              <ReceivedTrade key={t.id} trade={t} from={nameOf(t.fromId)} tools={tools} skills={skills}
                onAccept={given => answer(t, 'ACCEPTED', 'Você aceitou. Agora falta o professor aprovar.', given)}
                onDecline={() => answer(t, 'DECLINED', 'Tudo bem, você não trocou.')} />
            ))}
          </ul>
        </section>
      )}

      <section className="card p-16" aria-labelledby="trade-new">
        <h2 id="trade-new" className="fs-18 text-main mt-0 mb-10">Pedir uma troca</h2>
        {!offered || !colleague
          ? <p className="fs-lg text-soft m-0">{offered ? 'Você ainda não tem colegas de turma cadastrados.' : 'Compre uma ferramenta de estudo para poder trocar.'}</p>
          : (
            <form className="stack gap-12" onSubmit={propose}>
              <label className="field-label" style={{ marginBottom: 0 }}>Ferramenta que você oferece
                <select className="field-area" value={offered.id} onChange={e => setToolId(e.target.value)}>{tools.map(t => <option key={t.id} value={t.id}>{toolName(t.skillId, skills)}</option>)}</select>
              </label>
              <label className="field-label" style={{ marginBottom: 0 }}>Colega
                <select className="field-area" value={colleague.id} onChange={e => setToId(e.target.value)}>{classmates.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              </label>
              <p className="fs-md text-soft m-0">{block ?? 'O colega escolhe qual ferramenta dá em troca, entre as que você ainda não tem.'}</p>
              <button type="submit" className="btn btn-primary" disabled={!!block}>Enviar pedido</button>
            </form>
          )}
      </section>

      {others.length > 0 && (
        <section aria-labelledby="trades-mine">
          <h2 id="trades-mine" className="fs-18 text-main mt-0 mb-10">Suas trocas</h2>
          <ul className="stack gap-10 p-0 m-0" style={{ listStyle: 'none' }}>
            {others.map(t => (
              <li key={t.id} className="card p-16 flex justify-between items-center wrap gap-10">
                <div className="min-w-0">
                  <strong className="block fs-lg text-main">{t.fromId === user.id ? `Você pediu a ${nameOf(t.toId)}` : `${nameOf(t.fromId)} pediu a você`}</strong>
                  <span className="block fs-md text-soft">{toolName(t.offered.skillId, skills)}{t.given && ` por ${toolName(t.given.skillId, skills)}`}</span>
                  <span className="block fs-md text-main">{t.toId === user.id && t.status === 'DECLINED' ? 'Você preferiu não trocar' : TRADE_STATUS[t.status]}</span>
                </div>
                {t.fromId === user.id && isOpenTrade(t) && <button type="button" className="btn btn-secondary btn-sm" onClick={() => answer(t, 'CANCELLED', 'Pedido cancelado.')}>Cancelar pedido</button>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

interface ReceivedTradeProps {
  trade: ToolTrade;
  from: string;
  tools: TradedTool[];
  skills: SubjectSkill[];
  onAccept: (given: TradedTool) => void;
  onDecline: () => void;
}

/** Pedido recebido: o aluno escolhe o que dá em troca ou diz que não quer */
function ReceivedTrade({ trade, from, tools, skills, onAccept, onDecline }: ReceivedTradeProps) {
  const [givenId, setGivenId] = useState('');
  const alreadyHas = tools.some(t => t.skillId === trade.offered.skillId);
  const options = alreadyHas ? [] : tools.filter(t => trade.wantedSkillIds.includes(t.skillId));
  const given = options.find(t => t.id === givenId) ?? options[0];
  return (
    <li className="card p-16 stack gap-10">
      <p className="fs-lg text-main m-0"><strong>{from}</strong> oferece: {toolName(trade.offered.skillId, skills)}.</p>
      {given
        ? <label className="field-label" style={{ marginBottom: 0 }}>O que você dá em troca
          <select className="field-area" value={given.id} onChange={e => setGivenId(e.target.value)}>{options.map(t => <option key={t.id} value={t.id}>{toolName(t.skillId, skills)}</option>)}</select>
        </label>
        : <p className="fs-md text-soft m-0">{alreadyHas ? 'Você já tem esta ferramenta.' : 'Você não tem uma ferramenta que falte para este colega.'}</p>}
      <div className="flex wrap gap-8">
        {given && <button type="button" className="btn btn-primary" onClick={() => onAccept({ id: given.id, skillId: given.skillId })}>Aceitar troca</button>}
        <button type="button" className="btn btn-secondary" onClick={onDecline}>Não quero trocar</button>
      </div>
    </li>
  );
}
