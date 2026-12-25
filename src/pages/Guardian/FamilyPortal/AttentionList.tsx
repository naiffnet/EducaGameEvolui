import type { FamilyAlert, FamilyTab } from '../../../engine/FamilyInsights';
import { CheckCircle2, Target } from 'lucide-react';
import { sectionTitle } from './shared';

const ALERT_COLORS: Record<FamilyAlert['level'], { border: string; bg: string; label: string }> = {
  danger: { border: 'var(--danger, #dc2626)', bg: 'rgba(220, 38, 38, 0.07)', label: 'Importante' },
  warning: { border: 'var(--warning, #d97706)', bg: 'rgba(217, 119, 6, 0.08)', label: 'Atenção' },
  info: { border: 'var(--primary)', bg: 'rgba(94, 58, 238, 0.06)', label: 'Novidade' },
};

interface AttentionListProps {
  alerts: FamilyAlert[];
  /** A aba do aviso existe para este cliente? */
  canOpen: (tab: FamilyTab) => boolean;
  onOpenTab: (tab: FamilyTab) => void;
}

/** O que precisa de atenção */
export function AttentionList({ alerts, canOpen, onOpenTab }: AttentionListProps) {
  return (
    <section className="card" aria-labelledby="fam-attention">
      <h3 id="fam-attention" style={sectionTitle}><Target size={18} style={{ color: 'var(--danger, #dc2626)' }} /> O que precisa de atenção</h3>
      {alerts.length === 0 ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(22, 163, 74, 0.08)', color: 'var(--text-primary)' }}>
          <CheckCircle2 size={20} style={{ color: 'var(--success, #16a34a)' }} />
          <span><strong>Tudo em dia!</strong> Nenhum ponto de atenção no momento.</span>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {alerts.map(a => (
            <li key={a.id} style={{
              display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', borderRadius: 'var(--radius-md)',
              background: ALERT_COLORS[a.level].bg, borderLeft: `4px solid ${ALERT_COLORS[a.level].border}`,
            }}>
              <span aria-hidden="true" style={{ fontSize: 20, lineHeight: 1 }}>{a.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: ALERT_COLORS[a.level].border }}>{ALERT_COLORS[a.level].label}</div>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{a.title}</div>
                {a.detail && <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{a.detail}</div>}
              </div>
              {a.tab !== 'summary' && canOpen(a.tab) && (
                <button className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px', whiteSpace: 'nowrap' }} onClick={() => onOpenTab(a.tab)}>
                  Ver detalhes
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
