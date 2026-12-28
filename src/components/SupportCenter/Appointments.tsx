import { PlusCircle } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';
import type { AppointmentsState } from './useAppointments';
import { AppointmentForm } from './AppointmentForm';
import { AppointmentCard } from './AppointmentCard';

/** Atendimento individual */
export function Appointments({ state, canRequest }: { state: AppointmentsState; canRequest: boolean }) {
  const { myAppointments, showApptForm, setShowApptForm, isStaff, setStatus } = state;
  return (
    <div>
      <div className="row justify-between mb-20">
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
          {isStaff ? 'Pedidos de atendimento' : 'Meus atendimentos'}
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
          {isStaff ? 'Nenhum pedido de atendimento.' : 'Nenhum atendimento marcado. Use o botão acima para pedir uma conversa presencial ou virtual.'}
        </EmptyState>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: 16 }}>
          {myAppointments.map(app => <AppointmentCard key={app.id} appointment={app} isStaff={isStaff} onStatus={status => setStatus(app, status)} />)}
        </div>
      )}
    </div>
  );
}
