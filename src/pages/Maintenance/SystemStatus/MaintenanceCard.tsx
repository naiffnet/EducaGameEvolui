import { useSystem } from '../../../context/SystemContext';
import { ShieldAlert } from 'lucide-react';

/** Liga e desliga o modo manutenção */
export function MaintenanceCard() {
  const { config, updateConfig } = useSystem();

  const toggleMaintenanceMode = () => {
    const nextVal = !config.maintenanceMode;
    updateConfig({ maintenanceMode: nextVal });
  };

  return (
    <div
      className="card"
      style={{
        border: config.maintenanceMode ? '2px solid var(--warning)' : '1px solid var(--border)',
        backgroundColor: config.maintenanceMode ? 'var(--warning-glow)' : 'var(--bg-secondary)'
      }}
    >
      <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <ShieldAlert size={20} style={{ color: config.maintenanceMode ? 'var(--warning)' : 'var(--text-secondary)' }} />
        Modo Manutenção
      </h3>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
        Quando ativado, bloqueia imediatamente o acesso de estudantes e professores à plataforma. Apenas administradores e engenheiros de suporte podem continuar logados para reparos.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          className={`btn ${config.maintenanceMode ? 'btn-danger' : 'btn-primary'}`}
          onClick={toggleMaintenanceMode}
          aria-pressed={config.maintenanceMode}
        >
          {config.maintenanceMode ? 'Desativar Manutenção' : 'Ativar Modo Manutenção'}
        </button>
        <span style={{ fontWeight: 'bold', color: config.maintenanceMode ? 'var(--danger)' : 'var(--success)' }}>
          Status: {config.maintenanceMode ? 'ISOLADO' : 'ONLINE'}
        </span>
      </div>
    </div>
  );
}
