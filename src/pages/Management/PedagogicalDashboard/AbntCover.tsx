import type { SystemConfig } from '../../../types';

/** Cabeçalho institucional, título e dados do documento */
export function AbntCover({ config, now }: { config: SystemConfig; now: Date }) {
  const currentDateFormatted = now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const currentTimeFormatted = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return (
    <>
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
    </>
  );
}
