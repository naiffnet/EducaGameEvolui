import { useState } from 'react';
import { db } from '../../../db/database';
import type { ClassElection, User } from '../../../types';
import { BLANK, electionOptions, optionLabel, paperFits } from '../../../engine/ClassElection';

interface VotingStepProps {
  election: ClassElection;
  students: User[];
  nameOf: (id: string) => string;
  onCount: (paper: Record<string, number>) => void;
}

/** Votação aberta: quem falta votar, os votos em papel e o encerramento */
export function VotingStep({ election, students, nameOf, onCount }: VotingStepProps) {
  const [paper, setPaper] = useState<Record<string, number>>({});
  const voters = db.getVoterIds(election);
  const missing = students.filter(s => !voters.includes(s.id));
  const onPaper = Object.values(paper).reduce((a, b) => a + b, 0);
  const fits = paperFits(paper, voters.length, students.length);
  const options = [...electionOptions(election), BLANK];

  const finish = () => {
    if (window.confirm(`Encerrar com ${voters.length + onPaper} de ${students.length} votos? Os votos são contados e apagados.`)) onCount(paper);
  };

  return (
    <>
      <h3 className="fs-16 text-main m-0">{election.round === 2 ? 'Segundo turno aberto' : 'Votação aberta'}</h3>
      {election.round === 2 && <p className="fs-lg text-main m-0">{election.result?.leaderId ? `Líder: ${nameOf(election.result.leaderId)}. Falta desempatar a vaga de vice.` : 'Houve empate. Se empatar de novo, o sistema sorteia.'}</p>}
      <p className="fs-lg text-main m-0">{voters.length} de {students.length} votaram pelo celular.</p>
      {missing.length > 0 && <p className="fs-md text-soft m-0">Ainda não votaram: {missing.map(s => s.name).join(', ')}.</p>}
      {missing.length > 0 && (
        <fieldset className="stack gap-8 p-12 m-0" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
          <legend className="fs-lg bold text-main">Votos em papel</legend>
          <p className="fs-md text-soft m-0">Entregue um papel só a quem está na lista acima, recolha dobrado e some aqui.</p>
          {options.map(o => (
            <label key={o} className="flex justify-between items-center gap-10 fs-lg text-main">{optionLabel(o, nameOf)}
              <input type="number" inputMode="numeric" min={0} max={missing.length} className="field-area" style={{ width: 90 }} value={paper[o] ?? 0} onChange={e => setPaper({ ...paper, [o]: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
            </label>
          ))}
          {!fits && <p role="alert" className="fs-md text-danger m-0">Há mais votos em papel do que alunos que faltam votar.</p>}
        </fieldset>
      )}
      <div><button type="button" className="btn btn-primary" disabled={!fits || voters.length + onPaper === 0} onClick={finish}>Encerrar e contar</button></div>
    </>
  );
}
