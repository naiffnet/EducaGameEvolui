import { useState, type FormEvent } from 'react';
import type { ClassElection, User } from '../../../types';
import { PROPOSAL_MAX } from '../../../engine/ClassElection';

interface CandidacyStepProps {
  election: ClassElection;
  students: User[];
  nameOf: (id: string) => string;
  onSave: (election: ClassElection, message: string) => void;
}

/** Candidaturas: o professor lê as propostas, inscreve quem não tem celular e começa a votação */
export function CandidacyStep({ election, students, nameOf, onSave }: CandidacyStepProps) {
  const [studentId, setStudentId] = useState('');
  const [proposal, setProposal] = useState('');
  const { candidates } = election;
  const free = students.filter(s => !candidates.some(c => c.id === s.id));

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!studentId || !proposal.trim()) return;
    onSave({ ...election, candidates: [...candidates, { id: studentId, proposal: proposal.trim() }] }, `Candidatura de ${nameOf(studentId)} registrada.`);
    setStudentId('');
    setProposal('');
  };
  const withdraw = (id: string) => {
    if (window.confirm(`Retirar a candidatura de ${nameOf(id)}? Converse antes com o aluno.`)) onSave({ ...election, candidates: candidates.filter(c => c.id !== id) }, 'Candidatura retirada.');
  };

  return (
    <>
      <h3 className="fs-16 text-main m-0">Candidaturas abertas</h3>
      {candidates.length === 0 && <p className="fs-lg text-soft m-0">Ninguém se candidatou ainda.</p>}
      <ul className="stack gap-8 p-0 m-0" style={{ listStyle: 'none' }}>
        {candidates.map(c => (
          <li key={c.id} className="p-12 bg-soft flex justify-between items-center wrap gap-8" style={{ borderRadius: 'var(--radius-md)' }}>
            <span className="fs-lg min-w-0" style={{ overflowWrap: 'anywhere' }}><strong className="block text-main">{nameOf(c.id)}</strong><span className="text-soft">{c.proposal}</span></span>
            <button type="button" className="btn btn-secondary btn-sm" aria-label={`Retirar candidatura de ${nameOf(c.id)}`} onClick={() => withdraw(c.id)}>Retirar</button>
          </li>
        ))}
      </ul>
      {free.length > 0 && (
        <details>
          <summary className="fs-lg text-main">Inscrever um aluno sem celular</summary>
          <form className="stack gap-10 mt-10" onSubmit={add}>
            <label className="field-label" style={{ marginBottom: 0 }}>Aluno
              <select className="field-area" required value={studentId} onChange={e => setStudentId(e.target.value)}><option value="">Escolha</option>{free.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            </label>
            <label className="field-label" style={{ marginBottom: 0 }}>Proposta dele
              <textarea className="field-area" rows={2} required maxLength={PROPOSAL_MAX} value={proposal} onChange={e => setProposal(e.target.value)} />
            </label>
            <div><button type="submit" className="btn btn-secondary">Inscrever</button></div>
          </form>
        </details>
      )}
      <p className="fs-md text-soft m-0">{candidates.length === 1 ? 'Com uma candidatura só, a turma vota "sim" ou "não".' : 'Depois que a votação começa, as candidaturas não mudam.'}</p>
      <div><button type="button" className="btn btn-primary" disabled={candidates.length === 0} onClick={() => onSave({ ...election, status: 'VOTING' }, 'Votação aberta. Os alunos votam em Minha Turma.')}>Começar a votação</button></div>
    </>
  );
}
