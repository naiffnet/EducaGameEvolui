import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import { parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import { grantXp } from '../../../engine/EvolutionEngine';
import { useToast } from '../../../components/EvolutionToast';

const TASK_ACTIVITY: Record<string, 'lesson_watched' | 'lesson_completed' | 'exercise_passed'> = {
  watch_lesson: 'lesson_watched',
  complete_lesson: 'lesson_completed',
  do_exercise: 'exercise_passed',
};

/** Tarefas diárias */
export function useStudentActions() {
  const { currentUser, refreshUser } = useAuth();
  const { config } = useSystem();
  const { addToast } = useToast();

  const handleCompleteTask = (taskId: string) => {
    if (!currentUser?.rpgCharacter) return;

    const schoolYear = parseSchoolYear(currentUser.schoolClass);
    // Create a fresh copy and mark the task as completed in dailyTasksCompleted
    const char = { ...currentUser.rpgCharacter };
    char.dailyProgress = {
      ...char.dailyProgress,
      dailyTasksCompleted: [...char.dailyProgress.dailyTasksCompleted, taskId],
    };

    const activity = TASK_ACTIVITY[taskId] || 'lesson_watched';
    const result = grantXp(char, activity, {
      title: 'Tarefa Diária',
      description: `Tarefa ${taskId} concluída!`,
      schoolYear,
      studyGoal: config.studyGoal,
    });

    db.updateUser({ ...currentUser, rpgCharacter: result.character });
    refreshUser();

    addToast({
      type: 'xp',
      title: 'Tarefa Diária!',
      description: `Completou: ${taskId}`,
      xpAmount: result.xpGained,
    });

    if (result.leveledUp) {
      addToast({
        type: 'levelup',
        title: `🌟 Nível ${result.character.level}!`,
        description: 'Continue estudando para evoluir ainda mais!',
      });
    }

    if (result.milestoneEarned) {
      addToast({
        type: 'milestone',
        title: `🏆 ${result.milestoneEarned.title}`,
        description: result.milestoneEarned.description,
      });
    }
  };

  return { handleCompleteTask };
}
