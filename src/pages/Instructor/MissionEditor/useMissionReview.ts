import { useState } from 'react';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { MissionData } from './useMissionData';

/** Avaliação das entregas: parecer, nota da habilidade e decisão */
export function useMissionReview({ currentUser, submissions, missions, subjectSkills, skillLabel, load }: MissionData) {
  const { addLog } = useSystem();
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewScores, setReviewScores] = useState<Record<string, string>>({});

  const handleReview = (submissionId: string, decision: 'APPROVED' | 'REJECTED') => {
    if (!currentUser) return;
    const note = reviewNotes[submissionId]?.trim() || (decision === 'APPROVED' ? 'Excelente trabalho! Atividade aprovada.' : 'Necessita de correções.');

    const submission = submissions.find(s => s.id === submissionId);
    const mission = missions.find(m => m.id === submission?.missionId);
    const linkedSkill = decision === 'APPROVED' && mission?.skillId && subjectSkills.some(s => s.id === mission.skillId) ? mission.skillId : null;
    const score = parseFloat((reviewScores[submissionId] ?? '').replace(',', '.'));
    if (linkedSkill && !(score >= 0 && score <= 10)) {
      alert('Informe a nota da habilidade (0 a 10) para aprovar esta entrega.');
      return;
    }

    const reviewed = db.reviewMissionSubmission(submissionId, decision, note, currentUser.id, currentUser.name);
    if (!reviewed) {
      alert('Esta entrega já foi avaliada ou não existe mais.');
      load();
      return;
    }

    // Missão ligada a uma habilidade: a aprovação vira avaliação da habilidade (histórico + recompensas)
    if (linkedSkill && submission && mission) {
      const result = db.assessSkill(submission.studentId, linkedSkill, score, `Missão "${mission.title}". ${note}`, { id: currentUser.id, name: currentUser.name });
      if (result?.reward?.masteredNow) {
        addLog('Habilidade Dominada', `Aluno dominou ${skillLabel(linkedSkill)} pela missão "${mission.title}".`);
      }
    }

    addLog(
      decision === 'APPROVED' ? 'Submissão Aprovada' : 'Submissão Recusada',
      `Entrega de missão avaliada pelo instrutor ${currentUser.name}.`
    );

    setReviewNotes(prev => { const next = { ...prev }; delete next[submissionId]; return next; });
    setReviewScores(prev => { const next = { ...prev }; delete next[submissionId]; return next; });
    load();
  };

  return { reviewNotes, setReviewNotes, reviewScores, setReviewScores, handleReview };
}

export type MissionReviewState = ReturnType<typeof useMissionReview>;
