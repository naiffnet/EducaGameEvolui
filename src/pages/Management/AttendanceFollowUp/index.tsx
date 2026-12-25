import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import type { AttendancePolicy, User } from '../../../types';
import { summarizeStudentAttendance } from '../../../engine/AttendanceRisk';
import { SearchCheck, Settings2 } from 'lucide-react';
import { useFollowUp } from './useFollowUp';
import { PRINT_CSS } from './printStyles';
import { PolicyEditor } from './PolicyEditor';
import { AlertCard } from './AlertCard';
import { CaseCard } from './CaseCard';
import { CaseSection } from './CaseSection';
import { CasePrint } from './CasePrint';

const STAFF = ['INSTRUCTOR', 'ADMIN', 'COORDINATOR', 'DIRECTOR'];
const MANAGERS = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];

export const AttendanceFollowUp: React.FC = () => {
  const { currentUser } = useAuth();
  if (!currentUser || !STAFF.includes(currentUser.role)) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>Acesso restrito à equipe da escola.</div>;
  }
  return <AttendanceFollowUpContent currentUser={currentUser} />;
};

const AttendanceFollowUpContent: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const state = useFollowUp(currentUser);
  const { config, updateConfig, addLog, policy, data, printCase, notice, setNotice } = state;
  const [showPolicy, setShowPolicy] = useState(false);
  const [showClosed, setShowClosed] = useState(false);
  const canManage = MANAGERS.includes(currentUser.role);

  const savePolicy = (p: AttendancePolicy) => {
    updateConfig({ attendancePolicy: p });
    addLog('Busca Ativa', `Regras de alerta: ${p.consecutiveAbsences} faltas seguidas ou ${p.absencesInWindow} em ${p.windowDays} dias; mínimo ${p.minAttendanceRate}%.`);
    setShowPolicy(false);
  };

  const active = data.cases.filter(c => c.status === 'OPEN' || c.status === 'FAMILY_CONTACTED' || c.status === 'REFERRED');
  const followUp = data.cases.filter(c => c.status === 'FOLLOW_UP');
  const closed = data.cases.filter(c => c.status === 'CLOSED');

  return (
    <div style={{ maxWidth: 1100 }}>
      <div className="no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <SearchCheck size={28} color="var(--danger)" />
          <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>Busca Ativa Escolar</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', marginTop: 0, maxWidth: 820 }}>
          Alunos com faltas que indicam risco de abandono, a partir da chamada. Cada caso segue o fluxo da cartilha
          "Todos na Escola" (CNMP): contato com a família, encaminhamento à rede de proteção e ao Conselho Tutelar quando
          preciso, e acompanhamento por 1 ano depois do retorno. Faltas justificadas não abrem alerta.
        </p>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
          <span>
            Alerta com <strong>{policy.consecutiveAbsences}</strong> faltas seguidas, <strong>{policy.absencesInWindow}</strong> em {policy.windowDays} dias
            ou frequência abaixo de <strong>{policy.minAttendanceRate}%</strong> (sempre sem justificativa).
          </span>
          {canManage && (
            <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => setShowPolicy(v => !v)}>
              <Settings2 size={13} /> Ajustar regras
            </button>
          )}
        </div>

        {showPolicy && <PolicyEditor policy={policy} onSave={savePolicy} />}

        {notice && (
          <div role="status" className="card" style={{ padding: 12, marginBottom: 16, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ color: 'var(--text-primary)' }}>{notice}</span>
            <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => setNotice(null)}>Fechar</button>
          </div>
        )}

        <section aria-labelledby="ba-alerts" style={{ marginBottom: 24 }}>
          <h2 id="ba-alerts" style={{ fontSize: 18, color: 'var(--text-primary)' }}>Novos alertas ({data.alerts.length})</h2>
          {data.alerts.length === 0 ? (
            <p style={{ color: 'var(--success)' }}>Nenhum aluno novo em risco pelas regras atuais.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {data.alerts.map(s => <AlertCard key={s.studentId} summary={s} state={state} />)}
            </div>
          )}
        </section>

        <CaseSection id="ba-active" title="Casos em andamento" empty="Nenhum caso aberto." cases={active} state={state} />
        <CaseSection id="ba-follow" title="Acompanhamento depois do retorno" empty="Nenhum aluno em acompanhamento pós-retorno." cases={followUp} state={state} />

        {closed.length > 0 && (
          <section aria-labelledby="ba-closed">
            <h2 id="ba-closed" style={{ fontSize: 18, color: 'var(--text-primary)' }}>
              <button type="button" onClick={() => setShowClosed(v => !v)} aria-expanded={showClosed} style={{ all: 'unset', cursor: 'pointer' }}>
                {showClosed ? '▾' : '▸'} Casos encerrados ({closed.length})
              </button>
            </h2>
            {showClosed && <div style={{ display: 'grid', gap: 10 }}>{closed.map(c => <CaseCard key={c.id} attendanceCase={c} state={state} />)}</div>}
          </section>
        )}
      </div>

      {printCase && (
        <CasePrint
          printCase={printCase}
          student={data.byId.get(printCase.studentId)}
          summary={summarizeStudentAttendance(printCase.studentId, data.records, data.now, policy)}
          config={config}
        />
      )}

      <style>{PRINT_CSS}</style>
    </div>
  );
};
