import type { PedagogicalData } from './usePedagogicalData';

/** Seção 3: alunos em risco */
export function AbntRisk({ studentsAtRisk }: { studentsAtRisk: PedagogicalData['studentsAtRisk'] }) {
  return (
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
  );
}
