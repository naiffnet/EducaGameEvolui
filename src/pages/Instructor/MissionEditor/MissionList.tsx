import { Swords } from 'lucide-react';
import { EmptyState } from '../../../components/ui/EmptyState';
import { EMPTY_BOX } from './styles';
import type { MissionData } from './useMissionData';
import type { MissionFormState } from './useMissionForm';
import { MissionCard } from './MissionCard';

/** Banco de missões do curso escolhido */
export function MissionList({ data, form }: { data: MissionData; form: MissionFormState }) {
  const { courseMissions, courseStudents, submissions, skillLabel, handleCloseEarly, handleDelete } = data;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {courseMissions.length === 0 && (
        <EmptyState title="Nenhuma Missão Cadastrada" icon={<Swords size={36} style={{ color: 'var(--text-tertiary)' }} />} style={EMPTY_BOX}>
          Clique no botão <strong>"Nova Missão no BD"</strong> para criar o primeiro desafio deste curso.
        </EmptyState>
      )}

      {courseMissions.map(mission => (
        <MissionCard
          key={mission.id}
          mission={mission}
          approvedCount={submissions.filter(s => s.missionId === mission.id && s.status === 'APPROVED').length}
          audienceSize={mission.type === 'REQUESTED' ? (mission.targetStudentIds?.length || 0) : courseStudents.length}
          skillLabel={skillLabel}
          onEdit={() => form.handleEditClick(mission)}
          onClone={() => form.handleCloneClick(mission)}
          onCloseEarly={() => handleCloseEarly(mission)}
          onDelete={() => handleDelete(mission)}
        />
      ))}
    </div>
  );
}
