import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { SubjectSkillBoard } from '../../components/SubjectSkillBoard';
import { Library } from 'lucide-react';

export const SubjectSkills: React.FC = () => {
  const { currentUser } = useAuth();
  if (!currentUser) return null;

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <Library size={28} color="var(--primary)" />
        <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>Habilidades por Matéria</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 20, maxWidth: 760 }}>
        Cada disciplina tem uma trilha de habilidades do seu ano. Quando o professor avalia você com a nota mínima,
        a habilidade fica <strong>dominada</strong>: você ganha XP, um marco e +1 no atributo da matéria.
        Melhorou sua nota em pelo menos 1 ponto? Isso também vale XP de <strong>superação</strong>.
        Domine a trilha inteira para virar <strong>Mestre da disciplina</strong>.
      </p>
      <SubjectSkillBoard student={currentUser} />
    </div>
  );
};
