import { CheckCircle2 } from 'lucide-react';
import { EmptyState } from '../../../components/ui/EmptyState';
import { EMPTY_BOX } from './styles';
import type { MissionData } from './useMissionData';
import type { MissionReviewState } from './useMissionReview';
import { ReviewCard } from './ReviewCard';

/** Fila de entregas esperando avaliação */
export function ReviewQueue({ data, review }: { data: MissionData; review: MissionReviewState }) {
  const { pendingQueue, students, skillLabel } = data;
  return (
    <div>
      {pendingQueue.length === 0 ? (
        <EmptyState title="Nenhuma Entrega Pendente" icon={<CheckCircle2 size={36} style={{ color: 'var(--success)' }} />} style={EMPTY_BOX}>
          Todas as entregas de missões enviadas pelos alunos já foram avaliadas!
        </EmptyState>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {pendingQueue.map(({ submission, mission }) => (
            <ReviewCard
              key={submission.id}
              submission={submission}
              mission={mission}
              studentName={students.find(s => s.id === submission.studentId)?.name || submission.studentId}
              skillLabel={skillLabel}
              review={review}
            />
          ))}
        </div>
      )}
    </div>
  );
}
