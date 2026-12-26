import { MISSION_PATHS, type Mission } from '../types';
import { deadline, formatDate, toISODate } from '../lib/dates';

const LINES = 14;

/** Missão em uma folha: o aluno faz sem celular e entrega ao professor */
export function PaperMission({ mission, schoolName }: { mission: Mission; schoolName: string }) {
  return (
    <section className="print-page">
      <div className="print-school">{schoolName}</div>
      <div className="print-fields"><span>Nome:</span><span>Turma:</span><span>Data:</span></div>
      <h1>{mission.rescue ? 'Missão de Resgate' : mission.guild ? 'Missão de guilda' : 'Missão'}: {mission.title}</h1>
      <p>{mission.description}</p>
      <p><strong>Entregar até:</strong> {formatDate(toISODate(deadline(mission.dueAt)))} · <strong>Professor(a):</strong> {mission.instructorName} · <strong>Recompensa:</strong> {mission.xpReward} XP</p>
      {!!mission.paths?.length && (
        <>
          <h2>Escolha seu caminho</h2>
          {mission.paths.map(id => <p key={id}>(&nbsp;&nbsp;&nbsp;) <strong>{MISSION_PATHS[id].label}</strong>: {MISSION_PATHS[id].hint}</p>)}
        </>
      )}
      <h2>{mission.guild ? 'O que cada um da guilda fez' : 'O que eu fiz e o que aprendi'}</h2>
      {Array.from({ length: LINES }, (_, i) => <div key={i} className="print-line" />)}
    </section>
  );
}
