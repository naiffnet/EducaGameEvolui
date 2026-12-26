import { BookOpen } from 'lucide-react';
import type { PedagogicalData } from './usePedagogicalData';

/** Frequência por turma */
export function ClassAttendance({ classes }: { classes: PedagogicalData['classes'] }) {
  return (
    <div className="card p-24">
      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
        <BookOpen size={18} className="text-brand" /> Frequência por Turma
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
            {classes.map(({ name, studentCount, rate }) => (
              <tr key={name}>
                <td className="extrabold">{name}</td>
                <td>{studentCount} alunos</td>
                <td style={{ fontWeight: 800, color: rate >= 85 ? 'var(--success)' : 'var(--warning)' }}>{rate}%</td>
                <td>
                  <span className={`badge ${rate >= 85 ? 'badge-student' : 'badge-maintenance'}`}>
                    {rate >= 85 ? 'Excelente' : 'Acompanhar'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
