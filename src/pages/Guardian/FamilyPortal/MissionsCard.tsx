import { BookOpen } from 'lucide-react';
import { sectionTitle, relativeDate } from './shared';
import type { StudentData } from './useFamilyData';

const SUBMISSION_STATUS = {
  APPROVED: { label: 'Aprovada', color: 'var(--success, #16a34a)' },
  PENDING: { label: 'Em análise', color: 'var(--warning, #d97706)' },
  REJECTED: { label: 'Refazer', color: 'var(--danger, #dc2626)' },
} as const;

/** Missões e entregas */
export function MissionsCard({ missions, firstName, now }: { missions: StudentData['missions']; firstName: string; now: Date }) {
  return (
    <section className="card" aria-labelledby="fam-missions">
      <h3 id="fam-missions" style={sectionTitle}><BookOpen size={18} style={{ color: 'var(--accent)' }} /> Missões e entregas</h3>
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        {([['APPROVED', missions.approved], ['PENDING', missions.pending], ['REJECTED', missions.rejected]] as const).map(([k, n]) => (
          <div key={k} style={{ flex: 1, textAlign: 'center', padding: '10px 6px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: SUBMISSION_STATUS[k].color }}>{n}</div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{SUBMISSION_STATUS[k].label}</div>
          </div>
        ))}
      </div>
      {missions.latest.length === 0 ? (
        <p style={{ color: 'var(--text-tertiary)', fontSize: 13, margin: 0 }}>{firstName} ainda não entregou nenhuma missão.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {missions.latest.slice(0, 4).map(s => (
            <li key={s.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13 }}>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {s.missionTitle ?? 'Missão'}
              </span>
              <span style={{ fontWeight: 700, color: SUBMISSION_STATUS[s.status].color, whiteSpace: 'nowrap' }}>
                {SUBMISSION_STATUS[s.status].label} · {relativeDate(s.reviewedAt ?? s.submittedAt, now)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
