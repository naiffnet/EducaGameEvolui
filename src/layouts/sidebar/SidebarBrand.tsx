import type { Ref } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';

interface SidebarBrandProps {
  /** Só ícones */
  collapsed: boolean;
  onToggleCollapsed: () => void;
  /** Gaveta do celular: no lugar de recolher, o botão fecha */
  isDrawer: boolean;
  closeButtonRef: Ref<HTMLButtonElement>;
  onCloseDrawer?: () => void;
}

/** Topo do menu: nome e logo da escola, e o botão de recolher ou fechar. */
export function SidebarBrand({ collapsed, onToggleCollapsed, isDrawer, closeButtonRef, onCloseDrawer }: SidebarBrandProps) {
  const { config } = useSystem();
  return (
    <div style={{
      padding: collapsed ? '8px 4px' : '12px 14px',
      background: 'var(--bg-tertiary)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: collapsed ? 'center' : 'space-between',
      gap: 10,
      boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
    }}>
      {!collapsed ? (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
            {config.schoolLogoUrl ? (
              <img
                src={config.schoolLogoUrl}
                alt={config.schoolName || 'Escola Contratante'}
                style={{ height: 32, width: 'auto', borderRadius: 'var(--radius-sm)', objectFit: 'contain' }}
              />
            ) : (
              <div style={{
                width: 32, height: 32, borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)',
                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem'
              }}>
                🏫
              </div>
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {config.schoolName || 'Colégio Evoluir & Saber'}
              </div>
              <div style={{ fontSize: '0.66rem', color: 'var(--primary)', fontWeight: 700 }}>
                Plataforma Contratada
              </div>
            </div>
          </div>

          {isDrawer ? (
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onCloseDrawer}
              className="btn btn-secondary"
              style={{ padding: 0, width: 40, height: 40, minWidth: 40, borderRadius: 'var(--radius-sm)' }}
              aria-label="Fechar menu"
              title="Fechar menu"
            >
              <X size={20} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapsed}
              className="btn btn-secondary"
              style={{ padding: '6px', width: 28, height: 28, minWidth: 28, borderRadius: 'var(--radius-sm)' }}
              title="Recolher Menu (Modo Apenas Ícones)"
              aria-label="Recolher menu"
            >
              <ChevronLeft size={16} />
            </button>
          )}
        </>
      ) : (
        <div className="nav-tooltip-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="btn btn-primary"
            style={{ padding: '6px', width: 40, height: 40, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="Expandir Menu Lateral"
          >
            <ChevronRight size={20} />
          </button>
          <div className="nav-tooltip">
            Expandir Menu ({config.schoolName || 'Escola'})
          </div>
        </div>
      )}
    </div>
  );
}
