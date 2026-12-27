import type { ClassElection } from '../types';
import { formatDate } from '../lib/dates';

/** Líder e vice-líder em exercício */
export function ClassLeaders({ election, nameOf }: { election: ClassElection; nameOf: (id: string) => string }) {
  const { leaderId, viceId, byDraw } = election.result ?? {};
  return (
    <div className="fs-lg text-main">
      <span className="block">🌟 Líder: <strong>{leaderId ? nameOf(leaderId) : 'vaga aberta'}</strong></span>
      <span className="block">🤝 Vice-líder: <strong>{viceId ? nameOf(viceId) : 'vaga aberta'}</strong></span>
      <span className="block fs-md text-soft">Mandato até {formatDate(election.termEndsOn)}.{byDraw && ' Houve empate no segundo turno, decidido por sorteio.'}</span>
    </div>
  );
}
