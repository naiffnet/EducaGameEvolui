import { useSystem } from '../../context/SystemContext';

/** Rodapé do menu: escola e versão do sistema. */
export function SidebarFooter({ collapsed }: { collapsed: boolean }) {
  const { config } = useSystem();
  return !collapsed ? (
    <div 
      style={{ 
        marginTop: '24px',
        padding: '12px 14px', 
        borderRadius: 'var(--radius-md)', 
        backgroundColor: 'var(--bg-tertiary)',
        border: '1px solid var(--border)',
        fontSize: '0.78rem',
        color: 'var(--text-tertiary)',
        display: 'flex',
        alignItems: 'center',
        gap: 10
      }}
    >
      <div 
        style={{ 
          width: 10, 
          height: 10, 
          borderRadius: 'var(--radius-full)', 
          backgroundColor: 'var(--success)',
          boxShadow: '0 0 8px var(--success)',
          flexShrink: 0
        }} 
      />
      <div style={{ overflow: 'hidden' }}>
        <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: 11, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
          {config.schoolName || 'EducaGame Evolui'}
        </div>
        <div style={{ fontSize: 10 }}>Plataforma Interativa v{config.systemVersion}</div>
      </div>
    </div>
  ) : (
    <div className="nav-tooltip-container" style={{ marginTop: '24px', display: 'flex', justifyContent: 'center' }}>
      <div 
        style={{ 
          width: 12, 
          height: 12, 
          borderRadius: 'var(--radius-full)', 
          backgroundColor: 'var(--success)',
          boxShadow: '0 0 8px var(--success)'
        }} 
      />
      <div className="nav-tooltip">
        Sistema Operacional (v{config.systemVersion})
      </div>
    </div>
  );
}
