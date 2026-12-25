import { useEffect, useRef } from 'react';
import { getNavGroups } from '../../config/navigation';
import type { TabId } from '../../config/tabs';
import { useSystem } from '../../context/SystemContext';
import type { User } from '../../types';
import { SidebarBrand } from './SidebarBrand';
import { SidebarFooter } from './SidebarFooter';
import { SidebarGroup } from './SidebarGroup';

interface SidebarProps {
  user: User;
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /** Celular/tablet: o menu é uma gaveta sobre a tela */
  isMobile: boolean;
  drawerOpen: boolean;
  onCloseDrawer?: () => void;
}

export function Sidebar({ user, activeTab, onSelect, collapsed, onToggleCollapsed, isMobile, drawerOpen, onCloseDrawer }: SidebarProps) {
  const { config } = useSystem();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Gaveta aberta: foco no botão de fechar, Esc fecha e a página de trás não rola
  useEffect(() => {
    if (!drawerOpen) return;
    closeButtonRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCloseDrawer?.(); };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [drawerOpen, onCloseDrawer]);

  return (
    <>
      {/* Fundo escuro atrás da gaveta (celular/tablet): tocar fora fecha */}
      {isMobile && (
        <div
          className={`app-sidebar-backdrop ${drawerOpen ? 'open' : ''}`}
          onClick={onCloseDrawer}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        className={`app-sidebar ${drawerOpen ? 'open' : ''}`}
        inert={isMobile && !drawerOpen}
        style={{
          backgroundColor: 'var(--bg-secondary)', 
          borderRight: '1px solid var(--border)',
          padding: collapsed ? '16px 8px' : '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
          overflowY: 'auto',
          transition: 'all 0.25s ease'
        }}
        aria-label="Menu Lateral de Navegação"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <SidebarBrand
            collapsed={collapsed}
            onToggleCollapsed={onToggleCollapsed}
            isDrawer={isMobile}
            closeButtonRef={closeButtonRef}
            onCloseDrawer={onCloseDrawer}
          />
          {getNavGroups(user, config.enabledModules).map(group => (
            <SidebarGroup key={group.groupId} group={group} activeTab={activeTab} onSelect={onSelect} iconsOnly={collapsed} />
          ))}
        </div>
        <SidebarFooter collapsed={collapsed} />
      </aside>
    </>
  );
}
