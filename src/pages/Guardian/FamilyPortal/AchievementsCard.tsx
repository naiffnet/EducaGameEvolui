import { Trophy } from 'lucide-react';
import { sectionTitle, relativeDate } from './shared';
import type { StudentData } from './useFamilyData';

/** Conquistas recentes */
export function AchievementsCard({ achievements, firstName, now }: { achievements: StudentData['achievements']; firstName: string; now: Date }) {
  return (
    <section className="card" aria-labelledby="fam-achievements">
      <h3 id="fam-achievements" style={sectionTitle}><Trophy size={18} style={{ color: '#d97706' }} /> Conquistas recentes</h3>
      {achievements.length === 0 ? (
        <p className="text-faint fs-13 m-0">
          Ainda não há conquistas registradas. Elas aparecem aqui quando {firstName} domina uma habilidade ou conclui uma missão.
        </p>
      ) : (
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {achievements.map(a => (
            <li key={a.id} className="flex gap-10 items-start">
              <span aria-hidden="true" style={{ fontSize: 18, width: 26, textAlign: 'center' }}>{a.icon}</span>
              <div className="flex-1">
                <div className="bold fs-14 text-main">{a.title}</div>
                <div className="fs-12 text-faint">
                  {relativeDate(a.date, now)}{a.detail ? ` · ${a.detail}` : ''}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
