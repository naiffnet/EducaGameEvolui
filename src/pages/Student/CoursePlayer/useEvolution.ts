import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import { getRpgClassName, type RpgCharacter } from '../../../types';
import { grantXp } from '../../../engine/EvolutionEngine';
import { parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import { useToast } from '../../../components/EvolutionToast';
import { getSkillForLevel } from './classSkills';

export interface LevelUp {
  oldLevel: number;
  newLevel: number;
  newSkill: string;
}

/** XP, nível, habilidades e medalhas ganhos ao estudar */
export function useEvolution() {
  const { currentUser, refreshUser } = useAuth();
  const { addLog, config } = useSystem();
  const { addToast } = useToast();
  const [levelUp, setLevelUp] = useState<LevelUp | null>(null);

  /** Process evolution using the engine */
  const processEvolution = (character: RpgCharacter | undefined, activity: Parameters<typeof grantXp>[1], details: Parameters<typeof grantXp>[2]) => {
    if (!currentUser || !character) return;

    // Use the EvolutionEngine to grant XP
    const result = grantXp(character, activity, { ...details, schoolYear: parseSchoolYear(currentUser.schoolClass), studyGoal: config.studyGoal });
    const updatedChar = result.character;
    const leveledUp = result.leveledUp;
    let newSkillUnlocked = '';
    const oldLevel = character.level;

    // Handle skill unlock on level up
    if (leveledUp) {
      newSkillUnlocked = getSkillForLevel(updatedChar.selectedClass, updatedChar.level);
      if (!updatedChar.unlockedSkills.includes(newSkillUnlocked)) {
        updatedChar.unlockedSkills = [...updatedChar.unlockedSkills, newSkillUnlocked];
      }

      // Show toast for level up
      addToast({
        type: 'levelup',
        title: `🌟 Nível ${updatedChar.level}!`,
        description: `Seu personagem evoluiu! ${newSkillUnlocked} desbloqueada!`,
        xpAmount: 0,
      });

      addLog(
        'Subiu de Nível',
        `Subiu para o Nível ${updatedChar.level} na classe ${getRpgClassName(updatedChar.selectedClass)}!`,
        'success'
      );
    }

    // Show toast for XP gained
    if (result.xpGained > 0 && !leveledUp) {
      addToast({
        type: 'xp',
        title: details.title,
        description: details.description,
        xpAmount: result.xpGained,
      });
    }

    // Show toast for milestone earned
    if (result.milestoneEarned) {
      addToast({
        type: 'milestone',
        title: `🏆 ${result.milestoneEarned.title}`,
        description: result.milestoneEarned.description,
        xpAmount: 0,
      });
    }

    // Build updated user
    const updatedUser = {
      ...currentUser,
      rpgCharacter: updatedChar,
    };

    // Award badges for reaching levels (Scouting system)
    const { level } = updatedChar;
    if (level === 2 && !updatedUser.unlockedBadges.includes('Scout: Explorador')) {
      updatedUser.unlockedBadges.push('Scout: Explorador');
    } else if (level === 3 && !updatedUser.unlockedBadges.includes('Scout: Guardião')) {
      updatedUser.unlockedBadges.push('Scout: Guardião');
    } else if (level >= 4 && !updatedUser.unlockedBadges.includes('Scout: Mestre Lendário')) {
      updatedUser.unlockedBadges.push('Scout: Mestre Lendário');
    }

    db.updateUser(updatedUser);
    refreshUser();

    if (leveledUp) {
      setLevelUp({
        oldLevel,
        newLevel: updatedChar.level,
        newSkill: newSkillUnlocked || 'Atributos Aumentados',
      });
    }
  };

  return { processEvolution, levelUp, closeLevelUp: () => setLevelUp(null) };
}
