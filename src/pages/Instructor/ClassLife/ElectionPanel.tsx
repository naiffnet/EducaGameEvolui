import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { ClassElection, User } from '../../../types';
import { ClassLeaders } from '../../../components/ClassLeaders';
import { DEFAULT_LEADER_TERM, currentLeaders, termEnd } from '../../../engine/ClassElection';
import { studentsOfClass } from '../../../engine/LearningMilestones';
import { newId } from '../../../lib/ids';
import { CandidacyStep } from './CandidacyStep';
import { VotingStep } from './VotingStep';

/** Eleição de líder e vice: o professor abre, confere as candidaturas e encerra a votação */
export function ElectionPanel({ schoolClass, user, users }: { schoolClass: string; user: User; users: User[] }) {
  const { refreshUser } = useAuth();
  const { config, addLog } = useSystem();
  const [message, setMessage] = useState('');
  const elections = db.getElections().filter(e => e.schoolClass === schoolClass);
  const open = elections.find(e => e.status !== 'CLOSED');
  const leaders = currentLeaders(elections, schoolClass, new Date());
  const students = studentsOfClass(users, schoolClass).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const nameOf = (id: string) => users.find(u => u.id === id)?.name ?? 'Aluno removido';
  const report = (text: string) => { setMessage(text); refreshUser(); };

  const start = () => {
    const now = new Date();
    db.saveElection({
      id: newId('election'), schoolClass, status: 'CANDIDACY', round: 1, candidates: [],
      termEndsOn: termEnd(config.leaderTerm ?? DEFAULT_LEADER_TERM, now), createdBy: user.id, createdAt: now.toISOString(),
    });
    addLog('Eleição de Turma', `Candidaturas abertas na turma ${schoolClass}.`);
    report('Candidaturas abertas. Os alunos veem em Minha Turma.');
  };
  const save = (e: ClassElection, text: string) => { db.saveElection(e); report(text); };
  const count = (e: ClassElection, paper: Record<string, number>) => {
    db.saveElection({ ...e, status: 'COUNTING', paper });
    addLog('Eleição de Turma', `Votação encerrada na turma ${schoolClass}.`);
    const after = db.getElections().find(i => i.id === e.id);
    report(after?.status === 'VOTING' ? 'Houve empate. O segundo turno já está aberto, só entre quem empatou.'
      : after?.status === 'CLOSED' && !after.result?.leaderId ? 'A turma não aceitou a candidatura. Você pode abrir uma nova eleição.' : 'Votação encerrada.');
  };
  const remove = (e: ClassElection, question: string, action: string) => {
    if (!window.confirm(question)) return;
    db.deleteElection(e.id);
    addLog('Eleição de Turma', `${action} na turma ${schoolClass}.`, 'warning');
    report(`${action}.`);
  };

  return (
    <section className="card p-20 stack gap-14" aria-labelledby="election-panel">
      <h2 id="election-panel" className="fs-18 text-main m-0">Líder e vice-líder</h2>
      <p role="status" className="fs-lg text-main m-0">{message}</p>
      {leaders && (
        <div className="flex justify-between items-center wrap gap-10">
          <ClassLeaders election={leaders} nameOf={nameOf} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => remove(leaders, 'Encerrar o mandato antes da data? A turma fica sem líder e sem vice até a próxima eleição.', 'Mandato encerrado')}>Encerrar mandato</button>
        </div>
      )}
      {!open && (
        <>
          <p className="fs-lg text-soft m-0">Os alunos se candidatam com uma proposta curta e a turma vota em segredo. O mais votado é líder e o segundo é vice. O sistema mostra só os eleitos, sem o número de votos.</p>
          <div><button type="button" className="btn btn-primary" onClick={start}>{leaders ? 'Abrir nova eleição' : 'Abrir candidaturas'}</button></div>
        </>
      )}
      {open?.status === 'CANDIDACY' && <CandidacyStep election={open} students={students} nameOf={nameOf} onSave={save} />}
      {open?.status === 'VOTING' && <VotingStep key={`${open.id}-${open.round}`} election={open} students={students} nameOf={nameOf} onCount={paper => count(open, paper)} />}
      {open?.status === 'COUNTING' && <p className="fs-lg text-main m-0">Contando os votos…</p>}
      {open && <div><button type="button" className="btn btn-secondary btn-sm" onClick={() => remove(open, 'Cancelar esta eleição? As candidaturas e os votos serão apagados.', 'Eleição cancelada')}>Cancelar eleição</button></div>}
    </section>
  );
}
