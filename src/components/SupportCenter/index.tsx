import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { User } from '../../types';
import { Calendar } from 'lucide-react';
import { useAppointments } from './useAppointments';
import { useReports } from './useReports';
import { Appointments } from './Appointments';
import { Reports } from './Reports';

export const SupportCenter: React.FC = () => {
  const { currentUser } = useAuth();
  if (!currentUser) return null;
  return <SupportCenterContent currentUser={currentUser} />;
};

const SupportCenterContent: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [activeSubTab, setActiveSubTab] = useState<'appointments' | 'reports'>('appointments');
  const appointments = useAppointments(currentUser);
  const reports = useReports(currentUser);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', textAlign: 'left' }}>
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calendar size={28} style={{ color: 'var(--primary)' }} /> Central de Apoio & Ouvidoria Escolar
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.92rem' }}>
            Agendamento de atendimentos presenciais ou virtuais e Canal Seguro de Proteção contra Bullying e Incidentes.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn ${activeSubTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 16px', fontSize: 13 }}
            onClick={() => setActiveSubTab('appointments')}
          >
            📅 Atendimento Individual
          </button>
          <button
            className={`btn ${activeSubTab === 'reports' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 16px', fontSize: 13 }}
            onClick={() => setActiveSubTab('reports')}
          >
            🛡️ Canal de Denúncias & Proteção
          </button>
        </div>
      </div>

      {activeSubTab === 'appointments' && <Appointments state={appointments} canRequest={currentUser.role === 'STUDENT'} />}
      {activeSubTab === 'reports' && <Reports state={reports} />}
    </div>
  );
};
