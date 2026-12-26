import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { RpgClass } from '../../types';
import { createHero } from '../../engine/HeroFactory';
import { CharacterCreator } from '../../components/CharacterCreator';
import { OnboardingModal } from '../../components/OnboardingModal';

const onboardingKey = (userId: string) => `lms_onboarding_done_${userId}`;

/** Entrada do aluno: cria o herói se ainda não tem, garante a missão de boas-vindas e mostra a apresentação uma vez */
export function StudentGate({ children }: { children: React.ReactNode }) {
  const { currentUser, refreshUser } = useAuth();
  const { addLog } = useSystem();
  const studentId = currentUser?.role === 'STUDENT' ? currentUser.id : null;
  const [readyFor, setReadyFor] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (!studentId) return;
    db.ensureWelcomeMission(studentId);
    setShowOnboarding(!localStorage.getItem(onboardingKey(studentId)));
    setReadyFor(studentId);
  }, [studentId]);

  if (!currentUser || !studentId) return children;

  if (!currentUser.rpgCharacter?.selectedClass) {
    const handleSelectClass = (selectedClass: RpgClass) => {
      db.updateUser({ ...currentUser, rpgCharacter: createHero(selectedClass) });
      refreshUser();
      addLog('Escolha de Classe', `Estudante escolheu a classe de RPG: ${selectedClass}`, 'success');
    };
    return <CharacterCreator onSelectClass={handleSelectClass} />;
  }

  // Só mostra a tela depois de a missão de boas-vindas existir
  if (readyFor !== studentId) return null;

  return (
    <>
      {children}
      {showOnboarding && (
        <OnboardingModal
          studentName={currentUser.name}
          character={currentUser.rpgCharacter}
          onClose={() => {
            localStorage.setItem(onboardingKey(studentId), 'true');
            setShowOnboarding(false);
          }}
        />
      )}
    </>
  );
}
