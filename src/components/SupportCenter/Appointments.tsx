import { PlusCircle } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';
import type { AppointmentsState } from './useAppointments';
import { AppointmentForm } from './AppointmentForm';
import { AppointmentCard } from './AppointmentCard';

/** Atendimento individual */
export function Appointments({ state, canRequest }: { state: AppointmentsState; canRequest: boolean }) {
  const { myAppointments, showApptForm, setShowApptForm } = state;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
          Meus Agendamentos de Atendimento
        </h3>
        {canRequest && (
          <button
            className="btn btn-primary"
            style={{ padding: '8px 16px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
            onClick={() => setShowApptForm(!showApptForm)}
          >
            <PlusCircle size={16} /> Agendar Novo Atendimento
          </button>
        )}
      </div>

      {showApptForm && <AppointmentForm {...state} />}

      {myAppointments.length === 0 ? (
        <EmptyState className="card">
          Nenhum agendamento de atendimento registrado. Clique no botão acima para marcar uma conversa presencial ou virtual!
        </EmptyState>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: 16 }}>
          {myAppointments.map(app => <AppointmentCard key={app.id} appointment={app} />)}
        </div>
      )}
    </div>
  );
}
