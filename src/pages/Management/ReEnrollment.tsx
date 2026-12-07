import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import { computeSchoolRows } from '../../db/schoolResults';
import type { EnrollmentStatus, ReEnrollmentStatus, User, YearClosing } from '../../types';
import { DEFAULT_GRADING_POLICY, YEAR_STATUS_LABELS, toCsv } from '../../engine/AcademicResult';
import { DEFAULT_ATTENDANCE_POLICY, isCaseActive } from '../../engine/AttendanceRisk';
import { REENROLLMENT_LABELS, buildYearClosing, computeEvasionByClass, currentSchoolYear, unfinishedRows } from '../../engine/ReEnrollment';
import { CalendarCheck, FileDown, SearchCheck } from 'lucide-react';

const MANAGERS = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];
const fmtPct = (n: number | null) => (n === null ? '—' : `${String(n).replace('.', ',')}%`);

/** Situação de matrícula de quem sai da escola ao abrir o ano seguinte */
const LEAVING: Partial<Record<ReEnrollmentStatus, EnrollmentStatus>> = {
  NOT_RE_ENROLLED: 'NOT_RE_ENROLLED',
  TRANSFERRED_OUT: 'TRANSFERRED',
  COMPLETED: 'COMPLETED',
};

function download(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Encerramento do ano letivo e rematrícula. Fecha o resultado final de cada aluno, registra quem
 * se rematriculou e calcula a evasão por turma (quem não voltou no ano seguinte), indicador que a
 * Resolução CNE/CEB nº 7/2025 pede para acompanhar. Quem não volta pode ir direto para a busca
 * ativa (cartilha "Todos na Escola", CNMP).
 */
export const ReEnrollment: React.FC = () => {
  const { currentUser } = useAuth();
  const { config, updateConfig, addLog } = useSystem();
  const year = currentSchoolYear(config.schoolYear);
  const [version, setVersion] = useState(0);
  const [viewYear, setViewYear] = useState<number | null>(null);

  const closings = useMemo(() => db.getYearClosings(), [version]);
  const openRows = useMemo(
    () => computeSchoolRows(year, config.gradingPolicy ?? DEFAULT_GRADING_POLICY, config.attendancePolicy ?? DEFAULT_ATTENDANCE_POLICY),
    [year, config.gradingPolicy, config.attendancePolicy, version],
  );

  if (!currentUser || !MANAGERS.includes(currentUser.role)) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>Acesso restrito à coordenação e à direção.</div>;
  }

  const current = closings.find(c => c.year === year);
  const shown: YearClosing | undefined = viewYear !== null ? closings.find(c => c.year === viewYear) : current ?? closings[0];
  const editable = !!shown && !shown.nextYearStartedAt;
  const by = { id: currentUser.id, name: currentUser.name };
  const refresh = () => setVersion(v => v + 1);

  const closeYear = () => {
    const unfinished = unfinishedRows(openRows);
    if (unfinished > 0 && !window.confirm(`${unfinished} aluno(s) ainda estão cursando ou em recuperação. Encerrar o ano ${year} mesmo assim? A situação deles fica registrada como está hoje.`)) return;
    db.saveYearClosing(buildYearClosing(year, openRows, by));
    addLog('Encerramento do Ano Letivo', `Ano ${year} encerrado com ${openRows.length} aluno(s).`, 'success');
    setViewYear(null);
    refresh();
  };

  const setRow = (studentId: string, patch: { reEnrollment?: ReEnrollmentStatus; nextClass?: string }) => {
    if (!shown) return;
    db.updateYearClosingRow(shown.year, studentId, patch, by);
    refresh();
  };

  const openBuscaAtiva = (studentId: string) => {
    const student = db.getUsers().find(u => u.id === studentId);
    if (!student || !shown) return;
    db.openAttendanceCase(student, `Não se rematriculou para ${shown.year + 1}`, by);
    addLog('Busca Ativa', `Caso aberto para ${student.name}: não rematriculado para ${shown.year + 1}.`, 'warning');
    refresh();
  };

  const startNextYear = () => {
    if (!shown) return;
    const users = db.getUsers();
    for (const row of shown.rows) {
      const student = users.find(u => u.id === row.studentId);
      if (!student) continue;
      const leaving = LEAVING[row.reEnrollment];
      const updated: User = leaving
        ? { ...student, enrollmentStatus: leaving, leftAfterSchoolYear: shown.year }
        : { ...student, enrollmentStatus: undefined, leftAfterSchoolYear: undefined, schoolClass: row.nextClass?.trim() || student.schoolClass };
      db.updateUser(updated);
    }
    db.saveYearClosing({ ...shown, nextYearStartedAt: new Date().toISOString() });
    updateConfig({ schoolYear: shown.year + 1 });
    addLog('Ano Letivo', `Ano ${shown.year + 1} aberto. Turmas dos rematriculados atualizadas.`, 'success');
    setViewYear(null);
    refresh();
  };

  const evasion = shown ? computeEvasionByClass(shown) : null;
  const activeCases = new Set(db.getAttendanceCases().filter(isCaseActive).map(c => c.studentId));

  const exportCsv = () => {
    if (!shown || !evasion) return;
    const header = ['Turma', 'Base (sem transferidos e concluintes)', 'Rematriculados', 'Não rematriculados', 'Pendentes', 'Transferidos', 'Concluintes', 'Taxa de evasão (%)'];
    const line = (i: typeof evasion.total) => [i.schoolClass, i.base, i.reEnrolled, i.notReEnrolled, i.pending, i.transferredOut, i.completed, i.evasionRate];
    download(`evasao-${shown.year}-${shown.year + 1}.csv`, toCsv([header, ...evasion.classes.map(line), line(evasion.total)]));
    addLog('Exportação', `Evasão ${shown.year}→${shown.year + 1} exportada em CSV.`);
  };

  const inputStyle: React.CSSProperties = { padding: 6, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: 12 };
  const th: React.CSSProperties = { textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-secondary)' };
  const td: React.CSSProperties = { padding: '8px 10px', borderBottom: '1px solid var(--border)', fontSize: 13 };

  return (
    <div style={{ maxWidth: 1200 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <CalendarCheck size={28} color="var(--primary)" />
        <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>Encerramento e Rematrícula</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginTop: 0, maxWidth: 860 }}>
        No fim do ano, encerre o ano letivo para guardar o resultado final de cada aluno. Depois registre a rematrícula:
        quem não voltar entra na <strong>taxa de evasão</strong> da turma, como no Censo Escolar (transferidos com matrícula
        em outra escola e concluintes do Ensino Médio não contam). Quem não se rematriculou pode ir direto para a Busca Ativa.
      </p>

      {!current && (
        <section className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }} aria-label={`Ano letivo ${year}`}>
          <div style={{ flex: 1, minWidth: 260 }}>
            <strong style={{ color: 'var(--text-primary)', fontSize: 16 }}>Ano letivo {year} em curso</strong>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {openRows.length} aluno(s) matriculado(s) · {unfinishedRows(openRows)} ainda sem resultado final (cursando ou em recuperação).
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={closeYear}>Encerrar o ano letivo {year}</button>
        </section>
      )}

      {closings.length > 1 && (
        <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          Ver ano encerrado
          <select value={shown?.year ?? ''} onChange={e => setViewYear(Number(e.target.value))} style={inputStyle}>
            {closings.map(c => <option key={c.year} value={c.year}>{c.year}</option>)}
          </select>
        </label>
      )}

      {shown && evasion && (
        <>
          <section aria-labelledby="ev-title" className="card" style={{ padding: 0, marginBottom: 20, overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <h2 id="ev-title" style={{ margin: 0, fontSize: 17, color: 'var(--text-primary)' }}>Evasão {shown.year} → {shown.year + 1}</h2>
                <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                  Ano encerrado em {new Date(shown.closedAt).toLocaleDateString('pt-BR')} por {shown.closedByName}
                  {shown.nextYearStartedAt ? ` · ano ${shown.year + 1} aberto em ${new Date(shown.nextYearStartedAt).toLocaleDateString('pt-BR')}` : ''}
                </div>
              </div>
              <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={exportCsv}><FileDown size={14} /> Exportar CSV</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
              <thead>
                <tr>{['Turma', 'Base', 'Rematriculados', 'Não voltaram', 'Pendentes', 'Transferidos', 'Concluintes', 'Taxa de evasão'].map(h => <th key={h} scope="col" style={th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {[...evasion.classes, evasion.total].map(i => (
                  <tr key={i.schoolClass} style={i === evasion.total ? { fontWeight: 700 } : undefined}>
                    <th scope="row" style={{ ...td, textAlign: 'left' }}>{i === evasion.total ? 'Toda a escola' : i.schoolClass}</th>
                    <td style={td}>{i.base}</td>
                    <td style={td}>{i.reEnrolled}</td>
                    <td style={{ ...td, color: i.notReEnrolled ? 'var(--danger)' : undefined }}>{i.notReEnrolled}</td>
                    <td style={{ ...td, color: i.pending ? 'var(--warning)' : undefined }}>{i.pending}</td>
                    <td style={td}>{i.transferredOut}</td>
                    <td style={td}>{i.completed}</td>
                    <td style={{ ...td, color: i.notReEnrolled ? 'var(--danger)' : undefined }}>
                      {fmtPct(i.evasionRate)}{i.pending ? <span style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}> (parcial)</span> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section aria-labelledby="re-title" className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', gap: 12, flexWrap: 'wrap' }}>
              <h2 id="re-title" style={{ margin: 0, fontSize: 17, color: 'var(--text-primary)' }}>Rematrícula para {shown.year + 1}</h2>
              {editable && (
                <button type="button" className="btn btn-primary" disabled={evasion.total.pending > 0} onClick={startNextYear}
                  title={evasion.total.pending > 0 ? 'Registre a rematrícula de todos os alunos antes' : undefined}>
                  Abrir o ano letivo {shown.year + 1}
                </button>
              )}
            </div>
            {editable && evasion.total.pending > 0 && (
              <p style={{ margin: 0, padding: '0 16px 8px', fontSize: 12, color: 'var(--text-tertiary)' }}>
                Faltam {evasion.total.pending} aluno(s). Ao abrir o ano seguinte, os rematriculados passam para a nova turma e quem saiu deixa de contar nas turmas.
              </p>
            )}
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
              <thead>
                <tr>{['Aluno', 'Turma', 'Resultado final', 'Rematrícula', 'Turma no ano seguinte', ''].map((h, k) => <th key={k} scope="col" style={th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {shown.rows.map(r => (
                  <tr key={r.studentId}>
                    <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 600 }}>{r.studentName}</th>
                    <td style={td}>{r.schoolClass ?? '—'}</td>
                    <td style={td}>{YEAR_STATUS_LABELS[r.result]}</td>
                    <td style={td}>
                      {editable ? (
                        <select aria-label={`Rematrícula de ${r.studentName}`} value={r.reEnrollment} onChange={e => setRow(r.studentId, { reEnrollment: e.target.value as ReEnrollmentStatus })}
                          style={{ ...inputStyle, color: r.reEnrollment === 'NOT_RE_ENROLLED' ? 'var(--danger)' : r.reEnrollment === 'PENDING' ? 'var(--warning)' : 'var(--text-primary)' }}>
                          {(Object.keys(REENROLLMENT_LABELS) as ReEnrollmentStatus[]).map(s => <option key={s} value={s}>{REENROLLMENT_LABELS[s]}</option>)}
                        </select>
                      ) : REENROLLMENT_LABELS[r.reEnrollment]}
                    </td>
                    <td style={td}>
                      {r.reEnrollment === 'RE_ENROLLED' || r.reEnrollment === 'PENDING' ? (
                        editable ? (
                          <input aria-label={`Turma de ${r.studentName} em ${shown.year + 1}`} defaultValue={r.nextClass ?? ''} placeholder="Ex: 9º Ano A"
                            onBlur={e => { if (e.target.value !== (r.nextClass ?? '')) setRow(r.studentId, { nextClass: e.target.value }); }} style={{ ...inputStyle, width: 130 }} />
                        ) : (r.nextClass ?? '—')
                      ) : <span style={{ color: 'var(--text-tertiary)' }}>—</span>}
                    </td>
                    <td style={td}>
                      {r.reEnrollment === 'NOT_RE_ENROLLED' && (
                        activeCases.has(r.studentId)
                          ? <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Em busca ativa</span>
                          : <button type="button" className="btn btn-secondary" style={{ fontSize: 12, display: 'flex', gap: 4, alignItems: 'center' }} onClick={() => openBuscaAtiva(r.studentId)}><SearchCheck size={13} /> Abrir busca ativa</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
};
