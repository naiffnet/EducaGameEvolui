import { useMemo } from 'react';
import { Castle } from 'lucide-react';
import type { User } from '../../../types';
import { db } from '../../../db/database';
import { masterOrderOf, mastersOf } from '../../../engine/MasterCatalog';
import { MasterPortrait } from '../../../components/MasterPortrait';

/** Os professores do aluno, como Mestres do reino da escola */
export function KingdomMasters({ user, users }: { user: User; users: User[] }) {
  const masters = useMemo(() => mastersOf(user, users, db.getCourses(), db.getMissions()), [user, users]);
  if (masters.length === 0) return null;
  return (
    <section className="card p-20" aria-labelledby="masters-title">
      <h2 id="masters-title" className="row gap-8 fs-18 text-main mt-0 mb-4"><Castle size={20} className="text-brand" /> Mestres do Reino</h2>
      <p className="fs-md text-soft mt-0 mb-14">Aqui, a magia é o conhecimento. São seus Mestres que ensinam e dão as missões.</p>
      <ul className="master-grid p-0 m-0" style={{ listStyle: 'none' }}>
        {masters.map(m => {
          const order = masterOrderOf(m.masterAvatar);
          return (
            <li key={m.id} className="row gap-12">
              <MasterPortrait user={m} size={64} />
              <span className="min-w-0">
                <strong className="block fs-lg text-main">{m.name}</strong>
                {order && m.masterAvatar && <span className="block fs-sm text-soft">{order.name[m.masterAvatar.gender]} · {order.place}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
