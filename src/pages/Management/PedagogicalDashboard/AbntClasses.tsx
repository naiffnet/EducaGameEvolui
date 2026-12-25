import type { PedagogicalData } from './usePedagogicalData';

/** Seção 2: diagnóstico por turma */
export function AbntClasses({ classes }: { classes: PedagogicalData['classes'] }) {
  return (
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
          {classes.map(({ name, studentCount, rate }) => (
            <tr key={name}>
              <td style={{ border: '1px solid #000', padding: '6px 8px', fontWeight: 'bold' }}>{name}</td>
              <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center' }}>{studentCount}</td>
              <td style={{ border: '1px solid #000', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>{rate}%</td>
              <td style={{ border: '1px solid #000', padding: '6px 8px' }}>
                {rate >= 85 ? 'Desempenho Excelente — Nível de engajamento elevado' : 'Acompanhamento Necessário — Faltas acima do limite estipulado'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
