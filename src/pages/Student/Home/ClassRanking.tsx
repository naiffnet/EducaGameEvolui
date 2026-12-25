import { getRpgClassName, type User } from '../../../types';
import { RpgAvatar } from '../../../components/RpgAvatar';
import { Trophy } from 'lucide-react';

/** Mural de Heróis da Turma */
export function ClassRanking({ students, currentUserId }: { students: User[]; currentUserId: string }) {
  return (
    <div className="evolution-card">
      <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Trophy size={20} style={{ color: 'var(--accent)' }} /> Mural de Heróis da Turma (Ranking)
      </h3>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
        Veja e compare as classes RPG, níveis de aventura e crachás de escoteiro dos seus colegas de turma!
      </p>

      <div className="table-container" style={{ border: 'none', padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Herói / Aluno</th>
              <th>Classe</th>
              <th>Nível RPG</th>
              <th>Conquistas</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => {
              const char = student.rpgCharacter;
              return (
                <tr key={student.id} style={{ backgroundColor: student.id === currentUserId ? 'var(--primary-glow)' : 'transparent' }}>
                  <td style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px' }}>
                    <RpgAvatar rpgClass={char?.selectedClass || null} level={char?.level || 1} gender={char?.gender || 'MALE'} heroSpecId={char?.heroSpecId} appearance={char?.appearance} size={40} />
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.9rem' }}>{student.name}</strong>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{student.email}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    {getRpgClassName(char?.selectedClass)}
                  </td>
                  <td style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--primary)' }}>
                    Lv. {char?.level || 1}
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {student.unlockedBadges.slice(0, 3).map((badge, idx) => (
                        <span
                          key={idx}
                          className="badge"
                          style={{
                            fontSize: '0.6rem',
                            padding: '2px 6px',
                            backgroundColor: 'var(--bg-tertiary)',
                            color: 'var(--text-secondary)',
                            borderRadius: 'var(--radius-sm)'
                          }}
                        >
                          {badge}
                        </span>
                      ))}
                      {student.unlockedBadges.length > 3 && (
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', fontWeight: 'bold' }}>
                          +{student.unlockedBadges.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
