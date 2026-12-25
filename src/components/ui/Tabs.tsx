import React from 'react';

interface TabsProps<T extends string> {
  tabs: { id: T; label: React.ReactNode; icon?: React.ReactNode }[];
  active: T;
  onChange: (id: T) => void;
  /** `buttons`: botões lado a lado; `underline`: linha sob a aba ativa */
  variant?: 'buttons' | 'underline';
  /** Liga cada aba ao painel `panel-<id>` da tela, que usa `aria-labelledby="tab-<id>"` */
  hasPanels?: boolean;
}

export function Tabs<T extends string>({ tabs, active, onChange, variant = 'buttons', hasPanels = false }: TabsProps<T>) {
  const underline = variant === 'underline';
  return (
    <div
      role={hasPanels ? 'tablist' : undefined}
      style={underline
        ? { display: 'flex', gap: 8, borderBottom: '2px solid var(--border)', marginBottom: 24 }
        : { display: 'flex', gap: 6 }}
    >
      {tabs.map(tab => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={underline ? 'btn' : `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
            {...(hasPanels
              ? { role: 'tab', id: `tab-${tab.id}`, 'aria-selected': isActive, 'aria-controls': `panel-${tab.id}` }
              : { 'aria-pressed': isActive })}
            style={underline
              ? {
                padding: '10px 20px', background: 'none', border: 'none', borderRadius: 0,
                borderBottom: `3px solid ${isActive ? 'var(--primary)' : 'transparent'}`,
                color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: 800, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: 8,
              }
              : { padding: '6px 12px', fontSize: 12 }}
          >
            {tab.icon} {tab.label}
          </button>
        );
      })}
    </div>
  );
}
