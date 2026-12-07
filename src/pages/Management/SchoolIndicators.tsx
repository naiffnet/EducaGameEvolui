import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { EnrollmentStatus, GradingPolicy, User } from '../../types';
import {
  DEFAULT_GRADING_POLICY, YEAR_STATUS_LABELS, computeClassIndicators, toCsv,
  type StudentYearResult,
} from '../../engine/AcademicResult';
import { DEFAULT_ATTENDANCE_POLICY } from '../../engine/AttendanceRisk';
import { computeEvasionByClass, currentSchoolYear } from '../../engine/ReEnrollment';
import { computeSchoolRows } from '../../db/schoolResults';
import { ChartBar, FileDown, Save } from 'lucide-react';

const STAFF = ['INSTRUCTOR', 'ADMIN', 'COORDINATOR', 'DIRECTOR'];
const MANAGERS = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];

const ENROLLMENT_LABELS: Record<EnrollmentStatus, string> = {
  ACTIVE: 'Matriculado',
  TRANSFERRED: 'Transferido',
  DROPPED_OUT: 'Deixou de frequentar (abandono)',
  NOT_RE_ENROLLED: 'Não se rematriculou',
  COMPLETED: 'Concluiu o Ensino Médio',
};
/** Situações que a escola marca durante o ano; as demais vêm da rematrícula */
const IN_YEAR_STATUSES: EnrollmentStatus[] = ['ACTIVE', 'TRANSFERRED', 'DROPPED_OUT'];

const STATUS_COLOR: Record<StudentYearResult['status'], string> = {
  IN_PROGRESS: 'var(--text-secondary)', RECOVERY: 'var(--warning)', PASSED: 'var(--success)',
  FAILED_GRADES: 'var(--danger)', FAILED_ATTENDANCE: 'var(--danger)', DROPPED_OUT: 'var(--danger)', TRANSFERRED: 'var(--text-tertiary)',
};

const fmtPct = (n: number | null) => (n === null ? '—' : `${String(n).replace('.', ',')}%`);

function download(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const SchoolIndicators: React.FC = () => {
  const { currentUser } = useAuth();
  const { config, updateConfig, addLog } = useSystem();
  const grading: GradingPolicy = config.gradingPolicy ?? DEFAULT_GRADING_POLICY;
  const attendancePolicy = config.attendancePolicy ?? DEFAULT_ATTENDANCE_POLICY;
  const [version, setVersion] = useState(0);
  const [school, setSchool] = useState({ schoolCity: config.schoolCity ?? '', inepCode: config.inepCode ?? '', ...grading });
  const [classFilter, setClassFilter] = useState('all');

  const schoolYear = currentSchoolYear(config.schoolYear);
  const lastClosing = db.getYearClosings().find(c => c.year <= schoolYear);
  const evasion = lastClosing ? computeEvasionByClass(lastClosing).total : null;

  const data = useMemo(() => {
    const rows = computeSchoolRows(schoolYear, grading, attendancePolicy);
    const students = rows.map(r => r.student);
    const classes = Array.from(new Set(students.map(s => s.schoolClass ?? 'Sem turma'))).sort();
    const indicators = classes.map(c => computeClassIndicators(c, rows.filter(r => (r.student.schoolClass ?? 'Sem turma') === c)));
    const total = computeClassIndicators('Escola', rows);
    return { rows, classes, indicators, total };
    // version força recarregar depois de mudar a situação de matrícula
  }, [schoolYear, grading, attendancePolicy, version]);

  if (!currentUser || !STAFF.includes(currentUser.role)) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>Acesso restrito à equipe da escola.</div>;
  }
  const canManage = MANAGERS.includes(currentUser.role);

  const saveSchool = (e: React.FormEvent) => {
    e.preventDefault();
    const passingGrade = Number(String(school.passingGrade).replace(',', '.'));
    if (!Number.isFinite(passingGrade) || passingGrade < 0 || passingGrade > 10) return;
    updateConfig({
      schoolCity: school.schoolCity.trim() || undefined,
      inepCode: school.inepCode.trim() || undefined,
      gradingPolicy: { passingGrade, termsPerYear: school.termsPerYear },
    });
    addLog('Dados da Escola', `Município, INEP e regra de aprovação atualizados (média ${passingGrade}, ${school.termsPerYear} bimestres).`);
  };

  const setEnrollment = (student: User, status: EnrollmentStatus) => {
    db.updateUser({ ...student, enrollmentStatus: status === 'ACTIVE' ? undefined : status });
    addLog('Situação de Matrícula', `${student.name}: ${ENROLLMENT_LABELS[status]}`, status === 'ACTIVE' ? 'success' : 'warning');
    setVersion(v => v + 1);
  };

  const rows = data.rows.filter(r => classFilter === 'all' || (r.student.schoolClass ?? 'Sem turma') === classFilter);

  const exportClasses = () => {
    const header = ['Turma', 'Matrículas', 'Transferidos', 'Aprovados', 'Reprovados', 'Abandono', 'Taxa de aprovação (%)', 'Taxa de reprovação (%)', 'Taxa de abandono (%)', 'Permanência (%)', 'Frequência média (%)', 'Em risco de evasão', 'Habilidades dominadas (%)'];
    const line = (i: typeof data.total) => [i.schoolClass, i.enrolled, i.transferred, i.passed, i.failed, i.droppedOut, i.passRate, i.failRate, i.dropoutRate, i.retentionRate, i.attendanceRate, i.atRisk, i.skillsMasteredRate];
    download(`indicadores-por-turma-${new Date().toISOString().slice(0, 10)}.csv`, toCsv([header, ...data.indicators.map(line), line(data.total)]));
    addLog('Exportação', 'Indicadores por turma exportados em CSV.');
  };

  const exportStudents = () => {
    const header = ['Matrícula', 'Aluno', 'Turma', 'Situação', 'Frequência (%)', 'Habilidades dominadas (%)', 'Componente', 'Média anual', 'Recuperação', 'Média final'];
    const lines: (string | number | null)[][] = [];
    for (const r of data.rows) {
      const base = [r.student.registrationId ?? '', r.student.name, r.student.schoolClass ?? '', YEAR_STATUS_LABELS[r.result.status], r.result.attendanceRate, r.skillsPercent];
      if (!r.result.courses.length) lines.push([...base, '', null, null, null]);
      for (const c of r.result.courses) lines.push([...base, c.courseName, c.average, c.recovery, c.finalGrade]);
    }
    download(`resultado-por-aluno-${new Date().toISOString().slice(0, 10)}.csv`, toCsv([header, ...lines]));
    addLog('Exportação', 'Resultado por aluno exportado em CSV (contém dados pessoais).', 'warning');
  };

  const inputStyle: React.CSSProperties = { padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' };
  const th: React.CSSProperties = { textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid var(--border)', fontSize: 12, color: 'var(--text-secondary)' };
  const td: React.CSSProperties = { padding: '8px 10px', borderBottom: '1px solid var(--border)', fontSize: 13 };

  return (
    <div style={{ maxWidth: 1200 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <ChartBar size={28} color="var(--success)" />
        <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>Resultados e Indicadores</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginTop: 0, maxWidth: 860 }}>
        Resultado final de cada aluno (média dos bimestres, recuperação e frequência mínima de 75%) e os indicadores mínimos
        que a Resolução CNE/CEB nº 7/2025 pede para acompanhar: aprovação, reprovação, abandono, permanência, frequência,
        risco de evasão e aprendizagem. Ano letivo <strong>{schoolYear}</strong>: só entram notas e chamadas deste ano.
      </p>
      <p style={{ color: 'var(--text-secondary)', marginTop: 0, maxWidth: 860, fontSize: 14 }}>
        {evasion && lastClosing
          ? <>Evasão {lastClosing.year} → {lastClosing.year + 1} (quem não se rematriculou): <strong style={{ color: evasion.notReEnrolled ? 'var(--danger)' : undefined }}>{fmtPct(evasion.evasionRate)}</strong> ({evasion.notReEnrolled} de {evasion.base}){evasion.pending ? `, ${evasion.pending} rematrícula(s) pendente(s)` : ''}. Detalhes por turma em Encerramento e Rematrícula.</>
          : <>A evasão aparece depois do primeiro encerramento de ano letivo, em Encerramento e Rematrícula.</>}
      </p>

      {canManage && (
        <form onSubmit={saveSchool} className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
            Município / UF
            <input value={school.schoolCity} onChange={e => setSchool({ ...school, schoolCity: e.target.value })} placeholder="Ex: Guaíba / RS" style={inputStyle} />
          </label>
          <label style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
            Código INEP
            <input value={school.inepCode} onChange={e => setSchool({ ...school, inepCode: e.target.value.replace(/\D/g, '').slice(0, 8) })} inputMode="numeric" placeholder="8 dígitos" style={{ ...inputStyle, width: 120 }} />
          </label>
          <label style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
            Média para aprovação
            <input type="number" min={0} max={10} step={0.5} value={school.passingGrade} onChange={e => setSchool({ ...school, passingGrade: Number(e.target.value) })} style={{ ...inputStyle, width: 100 }} />
          </label>
          <label style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
            Etapas no ano
            <select value={school.termsPerYear} onChange={e => setSchool({ ...school, termsPerYear: Number(e.target.value) as GradingPolicy['termsPerYear'] })} style={inputStyle}>
              <option value={4}>4 bimestres</option>
              <option value={3}>3 trimestres</option>
              <option value={2}>2 semestres</option>
            </select>
          </label>
          <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Save size={14} /> Salvar</button>
        </form>
      )}

      <section aria-labelledby="ind-classes" className="card" style={{ padding: 0, marginBottom: 20, overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', gap: 12, flexWrap: 'wrap' }}>
          <h2 id="ind-classes" style={{ margin: 0, fontSize: 17, color: 'var(--text-primary)' }}>Indicadores por turma</h2>
          <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={exportClasses}><FileDown size={14} /> Exportar CSV</button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
          <thead>
            <tr>
              {['Turma', 'Matrículas', 'Aprovação', 'Reprovação', 'Abandono', 'Permanência', 'Frequência média', 'Em risco de evasão', 'Habilidades dominadas'].map(h => <th key={h} scope="col" style={th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {[...data.indicators, data.total].map(i => (
              <tr key={i.schoolClass} style={i === data.total ? { fontWeight: 700 } : undefined}>
                <th scope="row" style={{ ...td, textAlign: 'left' }}>{i === data.total ? 'Toda a escola' : i.schoolClass}</th>
                <td style={td}>{i.enrolled}{i.transferred ? ` (${i.transferred} transf.)` : ''}</td>
                <td style={td}>{fmtPct(i.passRate)} <span style={{ color: 'var(--text-tertiary)' }}>({i.passed})</span></td>
                <td style={td}>{fmtPct(i.failRate)} <span style={{ color: 'var(--text-tertiary)' }}>({i.failed})</span></td>
                <td style={{ ...td, color: i.droppedOut ? 'var(--danger)' : undefined }}>{fmtPct(i.dropoutRate)} <span style={{ color: 'var(--text-tertiary)' }}>({i.droppedOut})</span></td>
                <td style={td}>{fmtPct(i.retentionRate)}</td>
                <td style={{ ...td, color: i.attendanceRate !== null && i.attendanceRate < attendancePolicy.minAttendanceRate ? 'var(--danger)' : undefined }}>{fmtPct(i.attendanceRate)}</td>
                <td style={{ ...td, color: i.atRisk ? 'var(--danger)' : undefined }}>{i.atRisk}</td>
                <td style={td}>{fmtPct(i.skillsMasteredRate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ margin: 0, padding: '8px 16px 12px', fontSize: 12, color: 'var(--text-tertiary)' }}>
          Taxas sobre a matrícula final (sem os transferidos), como no Censo Escolar. Aprovação e reprovação só contam alunos com o ano fechado.
        </p>
      </section>

      <section aria-labelledby="ind-students" className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', gap: 12, flexWrap: 'wrap' }}>
          <h2 id="ind-students" style={{ margin: 0, fontSize: 17, color: 'var(--text-primary)' }}>Resultado por aluno</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <select aria-label="Filtrar por turma" value={classFilter} onChange={e => setClassFilter(e.target.value)} style={inputStyle}>
              <option value="all">Todas as turmas</option>
              {data.classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={exportStudents}><FileDown size={14} /> Exportar CSV</button>
          </div>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
          <thead>
            <tr>{['Aluno', 'Turma', 'Componentes (média final)', 'Frequência', 'Habilidades', 'Situação', 'Matrícula'].map(h => <th key={h} scope="col" style={th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(({ student, result, skillsPercent }) => (
              <tr key={student.id}>
                <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 600 }}>{student.name}</th>
                <td style={td}>{student.schoolClass ?? '—'}</td>
                <td style={{ ...td, fontSize: 12 }}>
                  {result.courses.length === 0 ? <span style={{ color: 'var(--text-tertiary)' }}>Sem notas</span> : result.courses.map(c => (
                    <div key={c.courseId}>
                      {c.courseName}: <strong style={{ color: c.finalGrade !== null && c.finalGrade < grading.passingGrade ? 'var(--danger)' : undefined }}>{c.finalGrade?.toFixed(1) ?? '—'}</strong>
                      <span style={{ color: 'var(--text-tertiary)' }}> ({c.terms.map(t => (t === null ? '·' : t.toFixed(1))).join(' / ')}{c.recovery !== null ? ` · rec. ${c.recovery.toFixed(1)}` : ''})</span>
                    </div>
                  ))}
                </td>
                <td style={{ ...td, color: result.attendanceRate !== null && result.attendanceRate < 75 ? 'var(--danger)' : undefined }}>{fmtPct(result.attendanceRate)}</td>
                <td style={td}>{fmtPct(skillsPercent)}</td>
                <td style={{ ...td, fontWeight: 700, color: STATUS_COLOR[result.status] }}>{YEAR_STATUS_LABELS[result.status]}</td>
                <td style={td}>
                  {canManage ? (
                    <select aria-label={`Situação de matrícula de ${student.name}`} value={student.enrollmentStatus ?? 'ACTIVE'} onChange={e => setEnrollment(student, e.target.value as EnrollmentStatus)} style={{ ...inputStyle, padding: 4, fontSize: 12 }}>
                      {IN_YEAR_STATUSES.map(s => <option key={s} value={s}>{ENROLLMENT_LABELS[s]}</option>)}
                    </select>
                  ) : ENROLLMENT_LABELS[student.enrollmentStatus ?? 'ACTIVE']}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
