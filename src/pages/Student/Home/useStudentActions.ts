import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { RpgClass } from '../../../types';
import { parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import { grantXp, createDefaultDailyProgress } from '../../../engine/EvolutionEngine';
import { useToast } from '../../../components/EvolutionToast';

const TASK_ACTIVITY: Record<string, 'lesson_watched' | 'lesson_completed' | 'exercise_passed' | 'daily_login'> = {
  watch_lesson: 'lesson_watched',
  complete_lesson: 'lesson_completed',
  do_exercise: 'exercise_passed',
  login: 'daily_login',
};

/** Escolha da classe do herói e tarefas diárias */
export function useStudentActions() {
  const { currentUser, refreshUser } = useAuth();
  const { addLog } = useSystem();
  const { addToast } = useToast();

  const handleSelectClass = (selectedClass: RpgClass) => {
    if (!currentUser) return;

    const rpgCharacter = {
      selectedClass,
      level: 1,
      xp: 0,
      unlockedSkills: [
        selectedClass === 'MAGE' ? 'Alquimia das Cores' :
        selectedClass === 'WARRIOR' ? 'Bússola de Funções' : 'Visão WCAG'
      ],
      stats: {
        strength: selectedClass === 'WARRIOR' ? 28 : selectedClass === 'RANGER' ? 10 : 8,
        intelligence: selectedClass === 'MAGE' ? 24 : selectedClass === 'RANGER' ? 14 : 12,
        dexterity: selectedClass === 'RANGER' ? 26 : selectedClass === 'WARRIOR' ? 16 : 14
      },
      milestones: [],
      dailyProgress: createDefaultDailyProgress(),
    };

    const updated = {
      ...currentUser,
      rpgCharacter
    };

    db.updateUser(updated);
    refreshUser();

    addLog(
      'Escolha de Classe',
      `Estudante escolheu a classe de RPG: ${selectedClass}`,
      'success'
    );
  };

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
      description: activity === 'daily_login'
        ? 'Login diário realizado!'
        : `Tarefa ${taskId} concluída!`,
      schoolYear,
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

  return { handleSelectClass, handleCompleteTask };
}
