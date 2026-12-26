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
      <h3 id="fam-missions" style={sectionTitle}><BookOpen size={18} className="text-accent" /> Missões e entregas</h3>
      <div className="flex gap-10 mb-14">
        {([['APPROVED', missions.approved], ['PENDING', missions.pending], ['REJECTED', missions.rejected]] as const).map(([k, n]) => (
          <div key={k} style={{ flex: 1, textAlign: 'center', padding: '10px 6px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: SUBMISSION_STATUS[k].color }}>{n}</div>
            <div className="fs-11 text-faint">{SUBMISSION_STATUS[k].label}</div>
          </div>
        ))}
      </div>
      {missions.latest.length === 0 ? (
        <p className="text-faint fs-13 m-0">{firstName} ainda não entregou nenhuma missão.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {missions.latest.slice(0, 4).map(s => (
            <li key={s.id} className="flex justify-between gap-10 fs-13">
              <span className="truncate text-main semibold">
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
