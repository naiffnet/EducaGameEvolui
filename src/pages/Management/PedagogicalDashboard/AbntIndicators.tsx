import type { PedagogicalData } from './usePedagogicalData';

/** Seção 1: resumo executivo e métricas globais */
export function AbntIndicators({ data }: { data: PedagogicalData }) {
  const { students, instructors, classes, globalAttendanceRate, studentsAtRisk } = data;
  return (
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
            <td style={{ border: '1px solid #000', padding: '6px 8px' }}>Distribuídos formalmente em {classes.length} turmas regulares</td>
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
  );
}
