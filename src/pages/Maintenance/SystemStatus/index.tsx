import React, { useState } from 'react';
import { useSystem } from '../../../context/SystemContext';
import { Settings, Terminal } from 'lucide-react';
import { Tabs } from '../../../components/ui/Tabs';
import { LogsPanel, type LogFilter } from './LogsPanel';
import { MaintenanceCard } from './MaintenanceCard';
import { BrandingCard } from './BrandingCard';
import { DatabaseCard } from './DatabaseCard';
import { Diagnostics } from './Diagnostics';

export const SystemStatus: React.FC = () => {
  const { logs } = useSystem();
  const [activeTab, setActiveTab] = useState<'status' | 'logs'>('status');
  // Fica aqui para o filtro não se perder ao trocar de aba
  const [logFilter, setLogFilter] = useState<LogFilter>('all');

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'left' }} role="region" aria-label="Painel de Controle do Sistema e Logs">
      {/* Title */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '8px' }}>
          Console de Manutenção e Auditoria
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Ative modos de isolamento para reparos de sistema, monitore as ações dos usuários e gerencie o banco de dados.
        </p>
      </div>

      {/* Tabs */}
      <Tabs
        variant="underline"
        hasPanels
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'status', label: 'Painel de Status', icon: <Settings size={16} /> },
          { id: 'logs', label: `Logs de Auditoria (${logs.length})`, icon: <Terminal size={16} /> },
        ]}
      />

      {/* Tab Panels */}
      <div style={{ minHeight: '300px' }}>
        {activeTab === 'status' && (
          <div id="panel-status" role="tabpanel" aria-labelledby="tab-status">
            <div className="split-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>
              {/* Left Side: System Controls */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <MaintenanceCard />
                <BrandingCard />
                <DatabaseCard />
              </div>

              <Diagnostics />
            </div>
          </div>
        )}

        {activeTab === 'logs' && <LogsPanel logFilter={logFilter} setLogFilter={setLogFilter} />}
      </div>
    </div>
  );
};
