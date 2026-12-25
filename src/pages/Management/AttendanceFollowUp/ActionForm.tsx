import type { AttendanceActionKind } from '../../../types';
import { ACTION_LABELS } from '../../../engine/AttendanceRisk';
import { inputStyle } from './shared';
import type { FollowUpState } from './useFollowUp';

/** Registro de uma providência no caso */
export function ActionForm({ kinds, state }: { kinds: AttendanceActionKind[]; state: FollowUpState }) {
  const { actionForm, setActionForm, submitAction } = state;
  if (!actionForm) return null;
  return (
    <form onSubmit={submitAction} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: 8, marginTop: 12 }}>
      <label style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
        Ação
        <select value={actionForm.kind} onChange={e => setActionForm({ ...actionForm, kind: e.target.value as AttendanceActionKind })} style={inputStyle}>
          {kinds.map(k => <option key={k} value={k}>{ACTION_LABELS[k]}</option>)}
        </select>
      </label>
      <label style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
        Meio (opcional)
        <input value={actionForm.channel} onChange={e => setActionForm({ ...actionForm, channel: e.target.value })} placeholder="Telefone, visita, ofício nº…" style={inputStyle} />
      </label>
      <label style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4, gridColumn: '1 / -1' }}>
        O que foi feito e combinado
        <textarea required rows={2} value={actionForm.description} onChange={e => setActionForm({ ...actionForm, description: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} />
      </label>
      {actionForm.kind === 'CONSELHO_TUTELAR' && (
        <p style={{ gridColumn: '1 / -1', margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
          Depois de registrar, use "Ficha do caso" para imprimir o histórico e anexar à comunicação ao Conselho Tutelar.
        </p>
      )}
      {actionForm.kind === 'RETURNED' && (
        <p style={{ gridColumn: '1 / -1', margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
          O caso passa para acompanhamento por 1 ano, para evitar novo abandono.
        </p>
      )}
      <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
        <button type="submit" className="btn btn-primary" style={{ fontSize: 13 }}>Salvar</button>
        <button type="button" className="btn btn-secondary" style={{ fontSize: 13 }} onClick={() => setActionForm(null)}>Cancelar</button>
      </div>
    </form>
  );
}
