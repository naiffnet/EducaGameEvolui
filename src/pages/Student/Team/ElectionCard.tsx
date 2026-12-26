import { useState, type FormEvent } from 'react';
import { Vote } from 'lucide-react';
import type { ClassElection, User } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { db } from '../../../db/database';
import { ClassLeaders } from '../../../components/ClassLeaders';
import { BLANK, PROPOSAL_MAX, currentLeaders, electionOptions, optionLabel } from '../../../engine/ClassElection';

/** Líderes da turma, candidatura e votação do aluno */
export function ElectionCard({ user, users }: { user: User; users: User[] }) {
  const { refreshUser } = useAuth();
  const [message, setMessage] = useState('');
  const elections = db.getElections().filter(e => e.schoolClass === user.schoolClass);
  const leaders = currentLeaders(elections, user.schoolClass, new Date());
  const open = elections.find(e => e.status !== 'CLOSED');
  if (!leaders && !open) return null;
  const nameOf = (id: string) => users.find(u => u.id === id)?.name ?? 'Colega';
  const done = (text: string) => { setMessage(text); refreshUser(); };

  return (
    <section className="evolution-card p-20 stack gap-12" aria-labelledby="election-title">
      <h2 id="election-title" className="row gap-8 fs-18 text-main m-0"><Vote size={20} className="text-brand" /> {open ? 'Eleição da turma' : 'Líderes da turma'}</h2>
      {leaders && <ClassLeaders election={leaders} nameOf={nameOf} />}
      <p className="fs-md text-soft m-0">Os líderes levam as ideias da turma aos professores e ajudam todos a participar. Eles não dão notas, não mudam missões e não ganham XP.</p>
      <p role="status" className="fs-lg bold text-success m-0">{message}</p>
      {open?.status === 'CANDIDACY' && <Candidacy key={open.id} election={open} user={user} nameOf={nameOf} onDone={done} />}
      {open?.status === 'VOTING' && <Voting key={`${open.id}-${open.round}`} election={open} user={user} nameOf={nameOf} onDone={done} />}
      {open?.status === 'COUNTING' && <p className="fs-lg text-main m-0">Contando os votos…</p>}
    </section>
  );
}

interface StepProps {
  election: ClassElection;
  user: User;
  nameOf: (id: string) => string;
  onDone: (message: string) => void;
}

function Candidacy({ election, user, nameOf, onDone }: StepProps) {
  const mine = election.candidates.find(c => c.id === user.id);
  const [proposal, setProposal] = useState(mine?.proposal ?? '');
  const others = election.candidates.filter(c => c.id !== user.id);
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!proposal.trim()) return;
    db.saveElection({ ...election, candidates: [...others, { id: user.id, proposal: proposal.trim() }] });
    onDone(mine ? 'Proposta atualizada.' : 'Sua candidatura foi registrada. Boa sorte!');
  };
  const leave = () => { db.saveElection({ ...election, candidates: others }); setProposal(''); onDone('Você retirou sua candidatura.'); };
  return (
    <>
      <p className="fs-lg text-main m-0">As candidaturas estão abertas. Qualquer aluno da turma pode participar.</p>
      <Proposals election={{ ...election, candidates: others }} nameOf={nameOf} />
      <form className="stack gap-10" onSubmit={save}>
        <label className="field-label" style={{ marginBottom: 0 }}>O que você quer fazer pela turma?
          <textarea className="field-area" rows={3} maxLength={PROPOSAL_MAX} required value={proposal} onChange={e => setProposal(e.target.value)} />
        </label>
        <span className="fs-sm text-soft">A turma e a equipe da escola vão ler. {proposal.length} de {PROPOSAL_MAX} letras.</span>
        <div className="flex wrap gap-8">
          <button type="submit" className="btn btn-primary">{mine ? 'Salvar proposta' : 'Quero me candidatar'}</button>
          {mine && <button type="button" className="btn btn-secondary" onClick={leave}>Retirar candidatura</button>}
        </div>
      </form>
    </>
  );
}

function Voting({ election, user, nameOf, onDone }: StepProps) {
  const [choice, setChoice] = useState('');
  const second = election.round === 2;
  if (db.getVoterIds(election).includes(user.id)) return <p className="fs-lg text-main m-0">✅ Seu voto está guardado. O resultado aparece aqui quando o professor encerrar a votação.</p>;
  const vote = (e: FormEvent) => {
    e.preventDefault();
    if (!choice) return;
    db.castVote(election, user.id, choice);
    onDone('Voto registrado. Obrigado por participar!');
  };
  const options = electionOptions(election);
  return (
    <>
      {second && <p className="fs-lg text-main m-0">Houve empate{election.result?.leaderId ? ` para vice-líder. ${nameOf(election.result.leaderId)} já foi eleito para a liderança` : ''}. Vote de novo entre quem empatou.</p>}
      <Proposals election={{ ...election, candidates: election.candidates.filter(c => !second || options.includes(c.id)) }} nameOf={nameOf} />
      <form className="stack gap-10" onSubmit={vote}>
        <fieldset className="stack gap-8 p-0 m-0" style={{ border: 'none' }}>
          <legend className="field-label p-0 mb-8">Seu voto</legend>
          {[...options, BLANK].map(o => (
            <label key={o} className={`path-option${choice === o ? ' chosen' : ''}`}>
              <input type="radio" name="election-vote" checked={choice === o} onChange={() => setChoice(o)} />
              <span className="fs-lg text-main">{optionLabel(o, nameOf)}</span>
            </label>
          ))}
        </fieldset>
        <span className="fs-md text-soft">O voto é secreto: nem os professores veem sua escolha. Depois de votar, não dá para mudar.</span>
        <button type="submit" className="btn btn-primary" disabled={!choice}>Confirmar voto</button>
      </form>
    </>
  );
}

function Proposals({ election, nameOf }: { election: ClassElection; nameOf: (id: string) => string }) {
  if (!election.candidates.length) return null;
  return (
    <ul className="stack gap-8 p-0 m-0" style={{ listStyle: 'none' }}>
      {election.candidates.map(c => (
        <li key={c.id} className="p-12 bg-soft fs-lg" style={{ borderRadius: 'var(--radius-sm)', overflowWrap: 'anywhere' }}><strong className="block text-main">{nameOf(c.id)}</strong><span className="text-soft">{c.proposal}</span></li>
      ))}
    </ul>
  );
}
