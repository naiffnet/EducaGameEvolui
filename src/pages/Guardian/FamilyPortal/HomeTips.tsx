import type React from 'react';
import { Home as HomeIcon } from 'lucide-react';
import { sectionTitle } from './shared';
import type { StudentData } from './useFamilyData';

function TipBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 6 }}>{title}</div>
      {children}
    </div>
  );
}

/** Como ajudar em casa */
export function HomeTips({ tips, firstName, showSkills }: { tips: StudentData['tips']; firstName: string; showSkills: boolean }) {
  return (
    <section className="card" aria-labelledby="fam-home">
      <h3 id="fam-home" style={sectionTitle}><HomeIcon size={18} style={{ color: 'var(--success, #16a34a)' }} /> Como ajudar em casa</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: 18 }}>
        {tips.learningStyle && (
          <TipBlock title="Jeito de aprender">
            <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{tips.learningStyle}</p>
            {tips.strengths.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {tips.strengths.map(s => (
                  <span key={s} style={{ fontSize: 12, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: 'rgba(22,163,74,.1)', color: 'var(--success, #16a34a)' }}>💪 {s}</span>
                ))}
              </div>
            )}
            <p style={{ margin: '8px 0 0', fontSize: 11, color: 'var(--text-tertiary)' }}>
              Baseado na família de herói que {firstName} escolheu. É uma afinidade, não um diagnóstico.
            </p>
          </TipBlock>
        )}
        {tips.encourage.length > 0 && (
          <TipBlock title="Vale incentivar">
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {tips.encourage.map(g => <li key={g}>{g}</li>)}
            </ul>
          </TipBlock>
        )}
        {showSkills && tips.nextSkills.length > 0 && (
          <TipBlock title="Pergunte como está indo em">
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {tips.nextSkills.map(s => (
                <li key={s.subject} style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <span aria-hidden="true">{s.emoji}</span> <strong style={{ color: 'var(--text-primary)' }}>{s.title}</strong>
                  <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}> · {s.subject}{s.inProgress ? ' · em andamento' : ' · próxima'}</span>
                </li>
              ))}
            </ul>
          </TipBlock>
        )}
      </div>
    </section>
  );
}
