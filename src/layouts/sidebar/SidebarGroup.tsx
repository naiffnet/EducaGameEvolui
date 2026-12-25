import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { TAB_ICONS, type MenuTabId, type NavGroup } from '../../config/navigation';
import type { TabId } from '../../config/tabs';

interface SidebarGroupProps {
  group: NavGroup;
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  /** Menu recolhido: só os ícones, sem o título do grupo */
  iconsOnly: boolean;
}

function TabIcon({ tab }: { tab: MenuTabId }) {
  const { icon: Icon, color } = TAB_ICONS[tab];
  return <Icon size={17} style={color ? { color } : undefined} />;
}

/** Grupo de abas do menu, que abre e fecha pelo título. */
export function SidebarGroup({ group, activeTab, onSelect, iconsOnly }: SidebarGroupProps) {
  const [closed, setClosed] = useState(false);

  if (iconsOnly) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
        {group.items.map(([tab, label]) => {
          const isActive = activeTab === tab;
          return (
            <div key={tab} className="nav-tooltip-container" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => onSelect(tab)}
                title={label}
                aria-label={label}
                className={`nav-link ${isActive ? 'active' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 46,
                  height: 46,
                  borderRadius: 'var(--radius-md)',
                  background: isActive ? 'var(--primary)' : 'var(--bg-tertiary)',
                  color: isActive ? '#fff' : 'var(--text-primary)',
                  border: isActive ? '1px solid var(--primary)' : '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: isActive ? '0 4px 12px rgba(139,92,246,0.3)' : 'none',
                }}
              >
                <TabIcon tab={tab} />
              </button>
              <div className="nav-tooltip">
                {label}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      style={{
        background: 'var(--bg-tertiary)',
        borderRadius: 'var(--radius-md)',
        padding: '10px 12px',
        border: '1px solid var(--border)',
      }}
    >
      <button
        type="button"
        onClick={() => setClosed(c => !c)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          background: 'transparent',
          border: 'none',
          padding: '6px 4px',
          cursor: 'pointer',
          color: 'var(--text-primary)',
          fontSize: '0.76rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          transition: 'all 0.2s ease',
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
          <span 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              width: 24, 
              height: 24, 
              borderRadius: 'var(--radius-sm)', 
              background: `${group.accentColor}22`,
              color: group.accentColor,
              flexShrink: 0
            }}
          >
            <group.icon size={15} />
          </span>
          <span style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
            {group.title}
          </span>
        </div>

        <span style={{ color: 'var(--text-tertiary)', flexShrink: 0, marginLeft: 4 }}>
          {closed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
        </span>
      </button>

      {!closed && (
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid var(--border)' }}>
          {group.items.map(([tab, label]) => {
            const isActive = activeTab === tab;

            return (
              <button
                key={tab}
                onClick={() => onSelect(tab)}
                className={`nav-link ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  fontSize: '0.86rem',
                  fontWeight: isActive ? 800 : 600,
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: isActive ? `3px solid ${group.accentColor}` : '3px solid transparent',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                  <TabIcon tab={tab} />
                  <span style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {label}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
