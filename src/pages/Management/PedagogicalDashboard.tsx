import React, { useState } from 'react';
import { db } from '../../db/database';
import type { User, AttendanceRecord } from '../../types';
import { useSystem } from '../../context/SystemContext';
import { DEFAULT_ATTENDANCE_POLICY, summarizeStudentAttendance } from '../../engine/AttendanceRisk';
import { 
  Building2, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  Printer, 
  CheckCircle2,
  BookOpen,
  GraduationCap
} from 'lucide-react';

export const PedagogicalDashboard: React.FC = () => {
  const { config } = useSystem();
  const policy = config.attendancePolicy ?? DEFAULT_ATTENDANCE_POLICY;
  const [users] = useState<User[]>(() => db.getUsers());
  const [attendance] = useState<AttendanceRecord[]>(() => db.getAttendanceRecords());

  const students = users.filter(u => u.role === 'STUDENT');
  const instructors = users.filter(u => u.role === 'INSTRUCTOR');

  // Compute school classes
  const schoolClasses = Array.from(new Set(students.map(s => s.schoolClass).filter((c): c is string => !!c))).sort();

  // Compute Attendance metrics
  const totalAttendanceCount = attendance.length;
  const presentCount = attendance.filter(a => a.present).length;
  const globalAttendanceRate = totalAttendanceCount > 0
    ? Math.round((presentCount / totalAttendanceCount) * 100)
    : null;

  // Alunos em risco pelas mesmas regras da Busca Ativa (faltas seguidas, faltas na janela, frequência < mínimo)
  const now = new Date();
  const studentsAtRisk = students
    .map(student => ({ student, summary: summarizeStudentAttendance(student.id, attendance, now, policy) }))
    .filter(item => item.summary.risk !== 'NONE')
    .map(item => ({ ...item, absences: item.summary.unjustified }));

  const currentDateFormatted = now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const currentTimeFormatted = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const fullDateExtenso = now.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'left' }}>
      {/* ── Screen Controls Header (Hidden in Print) ────────────────────── */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-primary)' }}>
            <Building2 size={28} style={{ color: 'var(--primary)' }} /> Painel de Gestão da Coordenação & Direção
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem' }}>
            Acompanhamento pedagógico executivo, controle de engajamento da escola e diagnóstico preventivo de frequência.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={handlePrintReport}
            className="btn btn-primary"
            style={{ padding: '10px 20px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, boxShadow: '0 4px 12px rgba(139,92,246,0.3)' }}
          >
            <Printer size={18} /> Imprimir / Exportar PDF (ABNT)
          </button>
        </div>
      </div>

      {/* ── Metric Cards Row (Screen Only) ───────────────────────────────── */}
      <div className="no-print" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 20, marginBottom: 32 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>Total de Alunos</span>
            <Users size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {students.length}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Em {schoolClasses.length} turmas ativas</span>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>Frequência Global</span>
            <TrendingUp size={20} style={{ color: 'var(--success)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success)' }}>
            {globalAttendanceRate === null ? '—' : `${globalAttendanceRate}%`}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{globalAttendanceRate === null ? 'Nenhuma chamada registrada ainda' : 'Média geral de presença na escola'}</span>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>Corpo Docente</span>
            <GraduationCap size={20} style={{ color: 'var(--accent)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {instructors.length}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Professores registrando chamadas</span>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>Alertas de Atenção</span>
            <AlertTriangle size={20} style={{ color: 'var(--danger)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--danger)' }}>
            {studentsAtRisk.length}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Alunos requerendo apoio pedagógico</span>
        </div>
      </div>

      {/* ── Main Grid (Screen Only) ─────────────────────────────────────── */}
      <div className="no-print split-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
        {/* Class Performance Table */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <BookOpen size={18} style={{ color: 'var(--primary)' }} /> Frequência por Turma
          </h3>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Turma</th>
                  <th>Alunos</th>
                  <th>Presença Média</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {schoolClasses.map(cName => {
                  const classStudentsCount = students.filter(s => s.schoolClass === cName).length;
                  const classAttendance = attendance.filter(a => a.schoolClass === cName);
                  const classPresents = classAttendance.filter(a => a.present).length;
                  const rate = classAttendance.length > 0 ? Math.round((classPresents / classAttendance.length) * 100) : 100;

                  return (
                    <tr key={cName}>
                      <td style={{ fontWeight: 800 }}>{cName}</td>
                      <td>{classStudentsCount} alunos</td>
                      <td style={{ fontWeight: 800, color: rate >= 85 ? 'var(--success)' : 'var(--warning)' }}>{rate}%</td>
                      <td>
                        <span className={`badge ${rate >= 85 ? 'badge-student' : 'badge-maintenance'}`}>
                          {rate >= 85 ? 'Excelente' : 'Acompanhar'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Students At Risk Radar */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <AlertTriangle size={18} style={{ color: 'var(--danger)' }} /> Radar de Apoio Pedagógico Preventivo
          </h3>

          {studentsAtRisk.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--success)', fontWeight: 700 }}>
              <CheckCircle2 size={32} style={{ marginBottom: 8 }} />
              <div>Nenhum estudante em situação de risco de frequência!</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {studentsAtRisk.map(item => (
                <div
                  key={item.student.id}
                  style={{
                    padding: 14,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--danger-glow)',
                    border: '1px solid var(--danger)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                      {item.student.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      Turma: <strong>{item.student.schoolClass || 'Sem Turma'}</strong> · Responsável: {item.student.guardianName || 'Não Informado'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--danger)' }}>{item.summary.reasons.join(' · ')}</div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span className="badge badge-admin" style={{ fontSize: 11 }}>
                      {item.absences} faltas sem justificativa
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* ── DOCUMENTO TÉCNICO-PEDAGÓGICO EM NORMA ABNT (PRODUÇÃO EM PDF/IMPRESSÃO) */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="abnt-document-print">
        {/* 1. Elementos Pré-Textuais / Cabeçalho Institucional ABNT */}
        <div style={{ textAlign: 'center', borderBottom: '2px solid #000', paddingBottom: 16, marginBottom: 24 }}>
          <h2 style={{ fontSize: '14pt', fontWeight: 'bold', textTransform: 'uppercase', margin: 0, letterSpacing: '0.5px' }}>
            {(config.schoolName || 'Estabelecimento de ensino').toUpperCase()}{config.inepCode ? ` · INEP ${config.inepCode}` : ''}
          </h2>
          <h3 style={{ fontSize: '12pt', fontWeight: 'bold', margin: '4px 0 0', textTransform: 'uppercase' }}>
            DIREÇÃO ESCOLAR & COORDENAÇÃO PEDAGÓGICA
          </h3>
          <p style={{ fontSize: '10pt', margin: '6px 0 0', fontStyle: 'italic' }}>
            SISTEMA INTEGRADO DE GESTÃO DE APRENDIZAGEM E AVALIAÇÃO DE DESEMPENHO DISCENTE
          </p>
        </div>

        {/* Capa / Título Principal do Relatório */}
        <div style={{ textAlign: 'center', margin: '30px 0 35px' }}>
          <h1 style={{ fontSize: '16pt', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>
            RELATÓRIO TÉCNICO-PEDAGÓGICO DE DESEMPENHO, FREQUÊNCIA E ENGAJAMENTO ACADÊMICO
          </h1>
          <p style={{ fontSize: '11pt', margin: '8px 0 0', textTransform: 'uppercase', fontWeight: 'bold', color: '#333' }}>
            DIAGNÓSTICO EXECUTIVO DE ASSIDUIDADE E PLANO PREVENTIVO DE RETENÇÃO ESCOLAR
          </p>
        </div>

        {/* Tabela Metadados do Documento (ABNT NBR 10719) */}
        <table className="abnt-table" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 28, fontSize: '10pt' }}>
          <tbody>
            <tr>
              <td style={{ border: '1px solid #000', padding: '6px 10px', fontWeight: 'bold', width: '30%', backgroundColor: '#f9f9f9' }}>NATUREZA DO DOCUMENTO:</td>
              <td style={{ border: '1px solid #000', padding: '6px 10px' }}>Relatório Técnico-Pedagógico Institucional (ABNT NBR 10719 / NBR 14724)</td>
            </tr>
            <tr>
              <td style={{ border: '1px solid #000', padding: '6px 10px', fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>ÓRGÃO EMISSOR:</td>
              <td style={{ border: '1px solid #000', padding: '6px 10px' }}>Módulo Executivo de Gestão Pedagógica — EducaGameEvolui LMS</td>
            </tr>
            <tr>
              <td style={{ border: '1px solid #000', padding: '6px 10px', fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>DATA E HORA DE EMISSÃO:</td>
              <td style={{ border: '1px solid #000', padding: '6px 10px' }}>{currentDateFormatted} às {currentTimeFormatted}</td>
            </tr>
            <tr>
              <td style={{ border: '1px solid #000', padding: '6px 10px', fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>JURISDIÇÃO / MUNICÍPIO:</td>
              <td style={{ border: '1px solid #000', padding: '6px 10px' }}>{config.schoolCity || 'Não informado (defina em Resultados e Indicadores)'}</td>
            </tr>
          </tbody>
        </table>

        {/* Seção 1: Resumo Executivo e Métricas Globais */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: '12pt', fontWeight: 'bold', textTransform: 'uppercase', margin: '0 0 10px', borderBottom: '1px solid #000', paddingBottom: 4 }}>
            1. RESUMO EXECUTIVO E INDICADORES MACRO
          </h3>
          <p style={{ textAlign: 'justify', textIndent: '1.25cm', lineHeight: 1.5, margin: '0 0 14px', fontSize: '11pt' }}>
            O presente documento relata a síntese quantitativa e qualitativa do acompanhamento educacional da instituição, fornecendo subsídios técnicos à Equipe Gestora para a avaliação da eficácia do plano de ensino, mensuração do índice de presença regular e tomada de decisão fundamentada em evidências.
          </p>

          <table className="abnt-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt' }}>
            <thead>
              <tr style={{ backgroundColor: '#eeeeee' }}>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left', fontWeight: 'bold' }}>INDICADOR PEDAGÓGICO CHAVE</th>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'center', fontWeight: 'bold', width: '25%' }}>MÉTRICA OBTIDA</th>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left', fontWeight: 'bold', width: '45%' }}>PARECER TÉCNICO / DIRETRIZ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ border: '1px solid #000', padding: '6px 8px' }}>Total de Alunos Matriculados</td>
                <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>{students.length} estudantes</td>
                <td style={{ border: '1px solid #000', padding: '6px 8px' }}>Distribuídos formalmente em {schoolClasses.length} turmas regulares</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '6px 8px' }}>Corpo Docente em Atividade</td>
                <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>{instructors.length} professores</td>
                <td style={{ border: '1px solid #000', padding: '6px 8px' }}>Registrando conteúdos, notas e presença diária</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '6px 8px' }}>Média de Assiduidade Global</td>
                <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>{globalAttendanceRate === null ? '—' : `${globalAttendanceRate}%`}</td>
                <td style={{ border: '1px solid #000', padding: '6px 8px' }}>{globalAttendanceRate === null ? 'Sem chamadas registradas' : globalAttendanceRate >= 85 ? 'Satisfatória — Dentro do parâmetro legal pré-fixado' : 'Abaixo da meta — Exige plano de ação urgente'}</td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #000', padding: '6px 8px' }}>Discentes sob Acompanhamento Especial</td>
                <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>{studentsAtRisk.length} estudantes</td>
                <td style={{ border: '1px solid #000', padding: '6px 8px' }}>Mapeados para intervenção pedagógica com a família</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Seção 2: Diagnóstico por Turma */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: '12pt', fontWeight: 'bold', textTransform: 'uppercase', margin: '0 0 10px', borderBottom: '1px solid #000', paddingBottom: 4 }}>
            2. DIAGNÓSTICO DE FREQUÊNCIA E ENGAJAMENTO POR TURMA
          </h3>
          <p style={{ textAlign: 'justify', textIndent: '1.25cm', lineHeight: 1.5, margin: '0 0 14px', fontSize: '11pt' }}>
            A análise discriminada por agrupamento turmático possibilita identificar a evolução do aprendizado coletivo e orientar ações direcionadas de reforço escolar e engajamento.
          </p>

          <table className="abnt-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt' }}>
            <thead>
              <tr style={{ backgroundColor: '#eeeeee' }}>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>TURMA REGULAR</th>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'center' }}>Nº DE DISCENTES</th>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'center' }}>ASSIDUIDADE MÉDIA</th>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>AVALIAÇÃO QUALITATIVA</th>
              </tr>
            </thead>
            <tbody>
              {schoolClasses.map(cName => {
                const classStudentsCount = students.filter(s => s.schoolClass === cName).length;
                const classAttendance = attendance.filter(a => a.schoolClass === cName);
                const classPresents = classAttendance.filter(a => a.present).length;
                const rate = classAttendance.length > 0 ? Math.round((classPresents / classAttendance.length) * 100) : 100;

                return (
                  <tr key={cName}>
                    <td style={{ border: '1px solid #000', padding: '6px 8px', fontWeight: 'bold' }}>{cName}</td>
                    <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center' }}>{classStudentsCount}</td>
                    <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>{rate}%</td>
                    <td style={{ border: '1px solid #000', padding: '6px 8px' }}>
                      {rate >= 85 ? 'Desempenho Excelente — Nível de engajamento elevado' : 'Acompanhamento Necessário — Faltas acima do limite estipulado'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Seção 3: Radar de Apoio Pedagógico Preventivo */}
        <div style={{ marginBottom: 30 }}>
          <h3 style={{ fontSize: '12pt', fontWeight: 'bold', textTransform: 'uppercase', margin: '0 0 10px', borderBottom: '1px solid #000', paddingBottom: 4 }}>
            3. RADAR DE APOIO PEDAGÓGICO PREVENTIVO (INTERVENÇÃO TEMPRANA)
          </h3>
          <p style={{ textAlign: 'justify', textIndent: '1.25cm', lineHeight: 1.5, margin: '0 0 14px', fontSize: '11pt' }}>
            Em observância às diretrizes educacionais de proteção ao direito de aprendizagem e prevenção do abandono escolar, constam na relação abaixo os estudantes que demandam notificação formal aos responsáveis legais e plano de recuperação.
          </p>

          <table className="abnt-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt' }}>
            <thead>
              <tr style={{ backgroundColor: '#eeeeee' }}>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>ESTUDANTE</th>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'center' }}>TURMA</th>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'center' }}>FALTAS</th>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>RESPONSÁVEL LEGAL</th>
                <th style={{ border: '1px solid #000', padding: '8px', textAlign: 'left' }}>ENCAMINHAMENTO PEDAGÓGICO</th>
              </tr>
            </thead>
            <tbody>
              {studentsAtRisk.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ border: '1px solid #000', padding: '12px', textAlign: 'center', fontStyle: 'italic' }}>
                    Nenhum estudante registrado em situação de vulnerabilidade de frequência nesta data.
                  </td>
                </tr>
              ) : (
                studentsAtRisk.map(item => (
                  <tr key={item.student.id}>
                    <td style={{ border: '1px solid #000', padding: '6px 8px', fontWeight: 'bold' }}>{item.student.name}</td>
                    <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center' }}>{item.student.schoolClass || '—'}</td>
                    <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold', color: '#a00' }}>{item.absences} faltas</td>
                    <td style={{ border: '1px solid #000', padding: '6px 8px' }}>{item.student.guardianName || 'Não Cadastrado'}</td>
                    <td style={{ border: '1px solid #000', padding: '6px 8px' }}>{item.summary.reasons.join('; ')}. Acompanhar pela Busca Ativa: contato com a família e, se preciso, rede de proteção.</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Seção 4: Parecer Final e Assinaturas ABNT */}
        <div style={{ marginTop: 40, pageBreakInside: avoidKey }}>
          <p style={{ textAlign: 'justify', textIndent: '1.25cm', lineHeight: 1.5, fontSize: '11pt', margin: '0 0 30px' }}>
            Por ser expressão da verdade e para que produza os efeitos pedagógicos e administrativos cabíveis, lavrou-se o presente relatório institucional, assinado digitalmente e fisicamente pelos gestores educacionais competentes.
          </p>

          <p style={{ textAlign: 'right', fontSize: '11pt', margin: '0 0 50px', fontWeight: 'bold' }}>
            {config.schoolCity ? `${config.schoolCity}, ` : ''}{fullDateExtenso}.
          </p>

          {/* Assinaturas dos Gestores */}
          <div style={{ display: 'flex', justifyContent: 'space-between', textAlign: 'center', marginTop: 50 }}>
            <div style={{ borderTop: '1px solid #000', width: '42%', paddingTop: 6 }}>
              <strong style={{ fontSize: '10pt' }}>DIREÇÃO ESCOLAR EXECUTIVA</strong><br />
              <span style={{ fontSize: '9pt' }}>Carimbo e Registro de Gestão</span>
            </div>

            <div style={{ borderTop: '1px solid #000', width: '42%', paddingTop: 6 }}>
              <strong style={{ fontSize: '10pt' }}>COORDENAÇÃO PEDAGÓGICA</strong><br />
              <span style={{ fontSize: '9pt' }}>Assinatura e Reg. Profissional</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Estilos CSS de Impressão Normatizados pela ABNT (NBR 10719 / NBR 14724) */}
      <style>{`
        /* Escondido na tela normal do app */
        .abnt-document-print {
          display: none;
        }

        @media print {
          /* Esconder elementos de tela do aplicativo */
          .no-print, header, nav, aside, button, .sidebar, .btn {
            display: none !important;
          }

          /* Configuração da Página em Folha A4 e Margens ABNT (Superior 3cm, Esquerda 3cm, Inferior 2cm, Direita 2cm) */
          @page {
            size: A4 portrait;
            margin: 3cm 2cm 2cm 3cm;
          }

          body, #root, main {
            background: white !important;
            color: black !important;
            font-family: 'Times New Roman', Times, serif !important;
            font-size: 11pt !important;
            line-height: 1.5 !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }

          /* Mostrar exclusivamente o documento técnico ABNT */
          .abnt-document-print {
            display: block !important;
            visibility: visible !important;
            width: 100% !important;
            background: white !important;
            color: black !important;
          }

          .abnt-table {
            border-collapse: collapse !important;
            width: 100% !important;
          }

          .abnt-table th, .abnt-table td {
            border: 1px solid #000 !important;
            color: #000 !important;
          }
        }
      `}</style>
    </div>
  );
};

const avoidKey = 'avoid' as const;
