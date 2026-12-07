import React, { useCallback, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { AttendanceActionKind, AttendanceCase, AttendancePolicy, User } from '../../types';
import {
  ACTION_LABELS, CASE_STATUS_LABELS, DEFAULT_ATTENDANCE_POLICY, absencesSinceReturn, allowedActions,
  findStudentsNeedingCase, followUpDaysLeft, summarizeStudentAttendance, type StudentAttendanceSummary,
} from '../../engine/AttendanceRisk';
import { SearchCheck, Printer, MessageSquare, Settings2, Phone } from 'lucide-react';

const STAFF = ['INSTRUCTOR', 'ADMIN', 'COORDINATOR', 'DIRECTOR'];
const MANAGERS = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];

const fmtDate = (iso?: string) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('pt-BR') : '—');

const STATUS_COLOR: Record<AttendanceCase['status'], string> = {
  OPEN: 'var(--danger)', FAMILY_CONTACTED: 'var(--warning)', REFERRED: 'var(--accent)', FOLLOW_UP: 'var(--primary)', CLOSED: 'var(--text-tertiary)',
};

/** Contatos para a busca ativa: responsáveis com conta, responsável do cadastro e outros contatos (CNMP, p. 69) */
function contactsOf(student: User | undefined): { label: string; phone?: string }[] {
  if (!student) return [];
  const list: { label: string; phone?: string }[] = db.getGuardiansForStudent(student.id).map(g => ({ label: g.guardian.name.includes(`(${g.relationship})`) ? g.guardian.name : `${g.guardian.name} (${g.relationship})`, phone: g.guardian.phoneNumber }));
  if (student.guardianName && !list.some(c => c.label.startsWith(student.guardianName!))) list.push({ label: `${student.guardianName} (responsável)`, phone: student.guardianPhone });
  for (const c of student.emergencyContacts ?? []) list.push({ label: `${c.name} (${c.relationship})`, phone: c.phone });
  return list;
}

export const AttendanceFollowUp: React.FC = () => {
  const { currentUser } = useAuth();
  const { config, updateConfig, addLog } = useSystem();
  const policy: AttendancePolicy = config.attendancePolicy ?? DEFAULT_ATTENDANCE_POLICY;

  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion(v => v + 1), []);
  const [showPolicy, setShowPolicy] = useState(false);
  const [draftPolicy, setDraftPolicy] = useState<AttendancePolicy>(policy);
  const [actionForm, setActionForm] = useState<{ caseId: string; kind: AttendanceActionKind; channel: string; description: string } | null>(null);
  const [printCase, setPrintCase] = useState<AttendanceCase | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showClosed, setShowClosed] = useState(false);

  const data = useMemo(() => {
    const now = new Date();
    const students = db.getUsers().filter(u => u.role === 'STUDENT');
    const records = db.getAttendanceRecords();
    const cases = db.getAttendanceCases().sort((a, b) => b.openedAt.localeCompare(a.openedAt));
    return {
      now, students, records, cases,
      alerts: findStudentsNeedingCase(students, records, cases, now, policy),
      byId: new Map(students.map(s => [s.id, s])),
    };
  }, [version, policy]);

  if (!currentUser || !STAFF.includes(currentUser.role)) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>Acesso restrito à equipe da escola.</div>;
  }
  const canManage = MANAGERS.includes(currentUser.role);
  const me = { id: currentUser.id, name: currentUser.name };

  const openCase = (s: StudentAttendanceSummary) => {
    const student = data.byId.get(s.studentId);
    if (!student) return;
    db.openAttendanceCase(student, s.reasons.join('; '), me);
    addLog('Busca Ativa', `Acompanhamento aberto para ${student.name}: ${s.reasons.join('; ')}`, 'warning');
    reload();
  };

  /** Mensagem pelo app aos responsáveis com conta; registra o contato no caso, se houver */
  const messageFamily = (student: User, c?: AttendanceCase) => {
    const guardians = db.getGuardiansForStudent(student.id);
    if (!guardians.length) {
      setNotice(`${student.name} não tem responsável com acesso ao app. Use os telefones da ficha.`);
      return;
    }
    const s = summarizeStudentAttendance(student.id, data.records, data.now, policy);
    const body = `Olá! Notamos ${s.consecutiveUnjustified > 1 ? `${s.consecutiveUnjustified} faltas seguidas` : 'faltas recentes'} de ${student.name.split(' ')[0]}. ` +
      'Está tudo bem? Queremos ajudar para que não perca o ritmo. Se houver atestado ou motivo, pode nos contar por aqui ou na secretaria.';
    for (const g of guardians) db.sendDirectMessage(currentUser, g.guardian, body, student.id);
    if (c) db.addAttendanceCaseAction(c.id, { kind: 'FAMILY_CONTACT', byId: me.id, byName: me.name, channel: 'Mensagem no app', description: body });
    addLog('Busca Ativa', `Mensagem enviada aos responsáveis de ${student.name}.`);
    setNotice(`Mensagem enviada a ${guardians.map(g => g.guardian.name).join(', ')}.`);
    reload();
  };

  const submitAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionForm || !actionForm.description.trim()) return;
    const updated = db.addAttendanceCaseAction(actionForm.caseId, {
      kind: actionForm.kind, byId: me.id, byName: me.name,
      channel: actionForm.channel.trim() || undefined, description: actionForm.description.trim(),
    });
    if (updated) addLog('Busca Ativa', `${ACTION_LABELS[actionForm.kind]} — ${updated.studentName}`);
    setActionForm(null);
    reload();
  };

  const savePolicy = () => {
    const p = draftPolicy;
    if ([p.consecutiveAbsences, p.absencesInWindow, p.windowDays, p.minAttendanceRate].some(n => !Number.isFinite(n) || n <= 0)) return;
    updateConfig({ attendancePolicy: p });
    addLog('Busca Ativa', `Regras de alerta: ${p.consecutiveAbsences} faltas seguidas ou ${p.absencesInWindow} em ${p.windowDays} dias; mínimo ${p.minAttendanceRate}%.`);
    setShowPolicy(false);
  };

  const printForm = (c: AttendanceCase) => {
    setPrintCase(c);
    setTimeout(() => window.print(), 50);
  };

  const active = data.cases.filter(c => c.status === 'OPEN' || c.status === 'FAMILY_CONTACTED' || c.status === 'REFERRED');
  const followUp = data.cases.filter(c => c.status === 'FOLLOW_UP');
  const closed = data.cases.filter(c => c.status === 'CLOSED');

  const inputStyle: React.CSSProperties = { padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' };

  const renderContacts = (student?: User) => {
    const contacts = contactsOf(student);
    return (
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
        {contacts.length === 0 ? <em>Sem contatos cadastrados — atualize a ficha do aluno.</em> : contacts.map(c => (
          <div key={c.label}><Phone size={11} aria-hidden="true" /> {c.label}{c.phone ? ` · ${c.phone}` : ''}</div>
        ))}
        {student?.address && <div>Endereço: {student.address}</div>}
      </div>
    );
  };

  const renderCase = (c: AttendanceCase) => {
    const student = data.byId.get(c.studentId);
    const s = summarizeStudentAttendance(c.studentId, data.records, data.now, policy);
    const kinds = allowedActions(c.status);
    const formOpen = actionForm?.caseId === c.id;
    return (
      <article className="card" style={{ padding: 16, borderLeft: `4px solid ${STATUS_COLOR[c.status]}` }} aria-label={`Caso de ${c.studentName}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>{c.studentName}</strong>
            <span style={{ color: 'var(--text-tertiary)', fontSize: 13 }}> · {c.schoolClass ?? 'Sem turma'}</span>
            <div style={{ fontSize: 12, marginTop: 2 }}>
              <span style={{ color: STATUS_COLOR[c.status], fontWeight: 700 }}>{CASE_STATUS_LABELS[c.status]}</span>
              <span style={{ color: 'var(--text-tertiary)' }}> · aberto em {fmtDate(c.openedAt)} por {c.openedByName}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Motivo: {c.reason}</div>
            <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
              Hoje: frequência {s.rate ?? '—'}% · {s.consecutiveUnjustified} falta(s) seguida(s) · última presença {fmtDate(s.lastPresence)}
            </div>
            {c.status === 'FOLLOW_UP' && (
              <div style={{ fontSize: 12, color: 'var(--primary)', marginTop: 2 }}>
                Retornou em {fmtDate(c.returnedAt)} · acompanhamento por mais {followUpDaysLeft(c, data.now)} dias · {absencesSinceReturn(c, data.records)} falta(s) sem justificativa desde o retorno
              </div>
            )}
            {renderContacts(student)}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            {student && c.status !== 'CLOSED' && (
              <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => messageFamily(student, c)}>
                <MessageSquare size={13} /> Mensagem à família
              </button>
            )}
            {kinds.length > 0 && (
              <button type="button" className="btn btn-primary" style={{ fontSize: 12, padding: '6px 10px' }}
                onClick={() => setActionForm(formOpen ? null : { caseId: c.id, kind: kinds[0], channel: '', description: '' })}>
                Registrar ação
              </button>
            )}
            <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => printForm(c)}>
              <Printer size={13} /> Ficha do caso
            </button>
          </div>
        </div>

        {formOpen && actionForm && (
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
        )}

        {c.actions.length > 0 && (
          <details style={{ marginTop: 10 }}>
            <summary style={{ cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)' }}>Histórico ({c.actions.length})</summary>
            <ol style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--text-secondary)' }}>
              {c.actions.map(a => (
                <li key={a.id} style={{ marginBottom: 4 }}>
                  <strong style={{ color: 'var(--text-primary)' }}>{fmtDate(a.at)} · {ACTION_LABELS[a.kind]}</strong>
                  {a.channel ? ` (${a.channel})` : ''} — {a.description} <span style={{ color: 'var(--text-tertiary)' }}>· {a.byName}</span>
                </li>
              ))}
            </ol>
          </details>
        )}
      </article>
    );
  };

  const printStudent = printCase ? data.byId.get(printCase.studentId) : undefined;
  const printSummary = printCase ? summarizeStudentAttendance(printCase.studentId, data.records, data.now, policy) : null;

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
            <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => { setDraftPolicy(policy); setShowPolicy(v => !v); }}>
              <Settings2 size={13} /> Ajustar regras
            </button>
          )}
        </div>

        {showPolicy && (
          <div className="card" style={{ padding: 16, marginBottom: 16 }}>
            <p style={{ marginTop: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              A cartilha não fixa números: use os da norma da sua rede de ensino. A frequência mínima legal é 75% (LDB, art. 24, VI).
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              {([
                ['consecutiveAbsences', 'Faltas seguidas'],
                ['absencesInWindow', 'Faltas na janela'],
                ['windowDays', 'Janela (dias)'],
                ['minAttendanceRate', 'Frequência mínima (%)'],
              ] as [keyof AttendancePolicy, string][]).map(([key, label]) => (
                <label key={key} style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {label}
                  <input type="number" min={1} value={draftPolicy[key]} onChange={e => setDraftPolicy({ ...draftPolicy, [key]: Number(e.target.value) })} style={{ ...inputStyle, width: 120 }} />
                </label>
              ))}
              <button type="button" className="btn btn-primary" onClick={savePolicy}>Salvar regras</button>
            </div>
          </div>
        )}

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
              {data.alerts.map(s => {
                const student = data.byId.get(s.studentId);
                return (
                  <article key={s.studentId} className="card" style={{ padding: 14, borderLeft: `4px solid ${s.risk === 'HIGH' ? 'var(--danger)' : 'var(--warning)'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <strong style={{ color: 'var(--text-primary)' }}>{student?.name}</strong>
                        <span style={{ color: 'var(--text-tertiary)', fontSize: 13 }}> · {student?.schoolClass ?? 'Sem turma'}</span>
                        <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 800, color: s.risk === 'HIGH' ? 'var(--danger)' : 'var(--warning)' }}>
                          {s.risk === 'HIGH' ? 'RISCO ALTO' : 'ATENÇÃO'}
                        </span>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.reasons.join(' · ')}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                          {s.absences} falta(s) em {s.total} dia(s) de chamada, {s.justified} justificada(s) · última presença {fmtDate(s.lastPresence)}
                        </div>
                        {renderContacts(student)}
                      </div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                        {student && (
                          <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => messageFamily(student)}>
                            <MessageSquare size={13} /> Mensagem à família
                          </button>
                        )}
                        <button type="button" className="btn btn-primary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => openCase(s)}>
                          Abrir acompanhamento
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section aria-labelledby="ba-active" style={{ marginBottom: 24 }}>
          <h2 id="ba-active" style={{ fontSize: 18, color: 'var(--text-primary)' }}>Casos em andamento ({active.length})</h2>
          {active.length === 0 ? <p style={{ color: 'var(--text-tertiary)' }}>Nenhum caso aberto.</p> : <div style={{ display: 'grid', gap: 10 }}>{active.map(c => <React.Fragment key={c.id}>{renderCase(c)}</React.Fragment>)}</div>}
        </section>

        <section aria-labelledby="ba-follow" style={{ marginBottom: 24 }}>
          <h2 id="ba-follow" style={{ fontSize: 18, color: 'var(--text-primary)' }}>Acompanhamento depois do retorno ({followUp.length})</h2>
          {followUp.length === 0 ? <p style={{ color: 'var(--text-tertiary)' }}>Nenhum aluno em acompanhamento pós-retorno.</p> : <div style={{ display: 'grid', gap: 10 }}>{followUp.map(c => <React.Fragment key={c.id}>{renderCase(c)}</React.Fragment>)}</div>}
        </section>

        {closed.length > 0 && (
          <section aria-labelledby="ba-closed">
            <h2 id="ba-closed" style={{ fontSize: 18, color: 'var(--text-primary)' }}>
              <button type="button" onClick={() => setShowClosed(v => !v)} aria-expanded={showClosed} style={{ all: 'unset', cursor: 'pointer' }}>
                {showClosed ? '▾' : '▸'} Casos encerrados ({closed.length})
              </button>
            </h2>
            {showClosed && <div style={{ display: 'grid', gap: 10 }}>{closed.map(c => <React.Fragment key={c.id}>{renderCase(c)}</React.Fragment>)}</div>}
          </section>
        )}
      </div>

      {/* Ficha impressa do caso, para a rede de proteção / Conselho Tutelar */}
      {printCase && printSummary && (
        <div className="case-print">
          <h1 style={{ fontSize: '14pt', textAlign: 'center', margin: 0 }}>{(config.schoolName || 'Estabelecimento de ensino').toUpperCase()}</h1>
          {config.inepCode && <p style={{ textAlign: 'center', margin: 0, fontSize: '10pt' }}>Código INEP {config.inepCode}</p>}
          <h2 style={{ fontSize: '12pt', textAlign: 'center' }}>FICHA DE ACOMPANHAMENTO DE INFREQUÊNCIA ESCOLAR</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt', marginBottom: 12 }}>
            <tbody>
              {[
                ['Estudante', printCase.studentName],
                ['Turma', printCase.schoolClass ?? '—'],
                ['Data de nascimento', fmtDate(printStudent?.birthDate)],
                ['Matrícula', printStudent?.registrationId ?? '—'],
                ['Endereço', printStudent?.address ?? '—'],
                ['Contatos', contactsOf(printStudent).map(c => `${c.label}${c.phone ? ` ${c.phone}` : ''}`).join('; ') || '—'],
                ['Motivo do alerta', printCase.reason],
                ['Frequência atual', `${printSummary.rate ?? '—'}% (${printSummary.absences} faltas em ${printSummary.total} dias; ${printSummary.justified} justificadas)`],
                ['Última presença', fmtDate(printSummary.lastPresence)],
                ['Situação do caso', CASE_STATUS_LABELS[printCase.status]],
              ].map(([k, v]) => (
                <tr key={k}><th style={{ border: '1px solid #000', padding: 4, textAlign: 'left', width: '30%' }}>{k}</th><td style={{ border: '1px solid #000', padding: 4 }}>{v}</td></tr>
              ))}
            </tbody>
          </table>
          <h3 style={{ fontSize: '11pt' }}>Providências da escola</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt' }}>
            <thead><tr>{['Data', 'Ação', 'Meio', 'Descrição', 'Responsável'].map(h => <th key={h} style={{ border: '1px solid #000', padding: 4 }}>{h}</th>)}</tr></thead>
            <tbody>
              {printCase.actions.length === 0 ? (
                <tr><td colSpan={5} style={{ border: '1px solid #000', padding: 4 }}>Nenhuma providência registrada ainda.</td></tr>
              ) : printCase.actions.map(a => (
                <tr key={a.id}>
                  <td style={{ border: '1px solid #000', padding: 4 }}>{fmtDate(a.at)}</td>
                  <td style={{ border: '1px solid #000', padding: 4 }}>{ACTION_LABELS[a.kind]}</td>
                  <td style={{ border: '1px solid #000', padding: 4 }}>{a.channel ?? '—'}</td>
                  <td style={{ border: '1px solid #000', padding: 4 }}>{a.description}</td>
                  <td style={{ border: '1px solid #000', padding: 4 }}>{a.byName}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: '9pt', marginTop: 12 }}>
            Documento com dados de criança ou adolescente: uso restrito à rede de proteção (ECA e LGPD).
            {config.schoolCity ? ` ${config.schoolCity}, ` : ' '}{new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}.
          </p>
          <div style={{ marginTop: 50, display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ borderTop: '1px solid #000', width: '42%', textAlign: 'center', fontSize: '10pt' }}>Direção / Coordenação</div>
            <div style={{ borderTop: '1px solid #000', width: '42%', textAlign: 'center', fontSize: '10pt' }}>Recebido por (Conselho Tutelar)</div>
          </div>
        </div>
      )}

      <style>{`
        .case-print { display: none; }
        @media print {
          body * { visibility: hidden !important; }
          .case-print, .case-print * { visibility: visible !important; }
          .case-print { display: block !important; position: absolute; left: 0; top: 0; width: 100%; color: #000; background: #fff; font-family: 'Times New Roman', serif; }
          @page { size: A4 portrait; margin: 2cm; }
        }
      `}</style>
    </div>
  );
};
