import type React from 'react';
import type { FamilyTab } from '../../../engine/FamilyInsights';

export interface FamilyTabItem {
  id: FamilyTab;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  visible: boolean;
}

export function FamilyTabs({ tabs, active, onSelect }: { tabs: FamilyTabItem[]; active: FamilyTab; onSelect: (tab: FamilyTab) => void }) {
  return (
    <div role="tablist" aria-label="Seções do acompanhamento" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
      {tabs.map(t => (
        <button
          key={t.id}
          role="tab"
          id={`family-tab-${t.id}`}
          aria-selected={active === t.id}
          aria-controls="family-tabpanel"
          onClick={() => onSelect(t.id)}
          className={`btn ${active === t.id ? 'btn-primary' : 'btn-secondary'}`}
          style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, whiteSpace: 'nowrap', padding: '8px 14px' }}
        >
          {t.icon} {t.label}
          {t.badge !== undefined && (
            <span aria-label={t.id === 'summary'
              ? `${t.badge} ${t.badge === 1 ? 'ponto' : 'pontos'} de atenção`
              : `${t.badge} ${t.badge === 1 ? 'item' : 'itens'}`} style={{
              minWidth: 18, height: 18, borderRadius: 9, fontSize: 11, fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px',
              background: t.id === 'summary' ? 'var(--danger, #dc2626)' : 'rgba(0,0,0,.12)', color: t.id === 'summary' ? '#fff' : 'inherit',
            }}>{t.badge}</span>
          )}
        </button>
      ))}
    </div>
  );
}
