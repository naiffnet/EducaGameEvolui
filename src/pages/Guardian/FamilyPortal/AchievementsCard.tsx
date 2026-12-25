import { Trophy } from 'lucide-react';
import { sectionTitle, relativeDate } from './shared';
import type { StudentData } from './useFamilyData';

/** Conquistas recentes */
export function AchievementsCard({ achievements, firstName, now }: { achievements: StudentData['achievements']; firstName: string; now: Date }) {
  return (
    <section className="card" aria-labelledby="fam-achievements">
      <h3 id="fam-achievements" style={sectionTitle}><Trophy size={18} style={{ color: '#d97706' }} /> Conquistas recentes</h3>
      {achievements.length === 0 ? (
        <p style={{ color: 'var(--text-tertiary)', fontSize: 13, margin: 0 }}>
          Ainda não há conquistas registradas. Elas aparecem aqui quando {firstName} domina uma habilidade ou conclui uma missão.
        </p>
      ) : (
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {achievements.map(a => (
            <li key={a.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span aria-hidden="true" style={{ fontSize: 18, width: 26, textAlign: 'center' }}>{a.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{a.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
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
