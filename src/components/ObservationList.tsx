import type { ReactNode } from 'react';
import type { MasterObservation } from '../types';
import { OBSERVATION_ASPECTS, competencyOf } from '../engine/MasterObservations';
import { formatDate } from '../lib/dates';

/** Observações do Mestre sobre um aluno */
export function ObservationList({ observations, action }: { observations: MasterObservation[]; action?: (observation: MasterObservation) => ReactNode }) {
  return (
    <ul className="stack gap-10 p-0 m-0" style={{ listStyle: 'none' }}>
      {observations.map(o => (
        <li key={o.id} className="p-14 bg-soft" style={{ borderRadius: 'var(--radius-md)' }}>
          <div className="flex justify-between gap-8">
            <strong className="fs-md text-main">{OBSERVATION_ASPECTS[o.aspect].emoji} {OBSERVATION_ASPECTS[o.aspect].label}</strong>
            {action?.(o)}
          </div>
          <p className="fs-lg text-main mt-6 mb-4">{o.seen}</p>
          {o.nextStep && <p className="fs-md text-soft mt-0 mb-4">👣 Próximo passo: {o.nextStep}</p>}
          <span className="fs-xs text-soft">{o.authorName}, {formatDate(o.createdAt)} · {competencyOf(o.aspect)}</span>
        </li>
      ))}
    </ul>
  );
}
