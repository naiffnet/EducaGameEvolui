import type { AttendanceCase, User, SystemConfig } from '../../../types';
import { ACTION_LABELS, CASE_STATUS_LABELS, type StudentAttendanceSummary } from '../../../engine/AttendanceRisk';
import { formatDate } from '../../../lib/dates';
import { contactsOf } from './shared';

interface CasePrintProps {
  printCase: AttendanceCase;
  student?: User;
  summary: StudentAttendanceSummary;
  config: SystemConfig;
}

/** Ficha impressa do caso, para a rede de proteção / Conselho Tutelar */
export function CasePrint({ printCase, student, summary, config }: CasePrintProps) {
  return (
    <div className="case-print">
      <h1 style={{ fontSize: '14pt', textAlign: 'center', margin: 0 }}>{(config.schoolName || 'Estabelecimento de ensino').toUpperCase()}</h1>
      {config.inepCode && <p style={{ textAlign: 'center', margin: 0, fontSize: '10pt' }}>Código INEP {config.inepCode}</p>}
      <h2 style={{ fontSize: '12pt', textAlign: 'center' }}>FICHA DE ACOMPANHAMENTO DE INFREQUÊNCIA ESCOLAR</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt', marginBottom: 12 }}>
        <tbody>
          {[
            ['Estudante', printCase.studentName],
            ['Turma', printCase.schoolClass ?? '—'],
            ['Data de nascimento', formatDate(student?.birthDate)],
            ['Matrícula', student?.registrationId ?? '—'],
            ['Endereço', student?.address ?? '—'],
            ['Contatos', contactsOf(student).map(c => `${c.label}${c.phone ? ` ${c.phone}` : ''}`).join('; ') || '—'],
            ['Motivo do alerta', printCase.reason],
            ['Frequência atual', `${summary.rate ?? '—'}% (${summary.absences} faltas em ${summary.total} dias; ${summary.justified} justificadas)`],
            ['Última presença', formatDate(summary.lastPresence)],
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
              <td style={{ border: '1px solid #000', padding: 4 }}>{formatDate(a.at)}</td>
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
  );
}
