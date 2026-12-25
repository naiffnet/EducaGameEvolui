import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { db } from '../../../db/database';
import type { User } from '../../../types';
import { CharacterCreator } from '../../../components/CharacterCreator';
import { OnboardingModal } from '../../../components/OnboardingModal';
import { BookOpen, Trophy } from 'lucide-react';
import { AnnouncementBoard } from '../../../components/AnnouncementBoard';
import { useCourseCatalog } from './useCourseCatalog';
import { useStudentActions } from './useStudentActions';
import { HomeBanner } from './HomeBanner';
import { CatalogView } from './CatalogView';
import { EvolutionView } from './EvolutionView';

type SubTab = 'catalog' | 'evolution';

interface HomeProps {
  onSelectCourse: (courseId: string) => void;
  defaultSubTab?: SubTab;
}

interface SubTabButtonProps {
  id: SubTab;
  active: boolean;
  onSelect: (id: SubTab) => void;
  children: React.ReactNode;
}

function SubTabButton({ id, active, onSelect, children }: SubTabButtonProps) {
  return (
    <button
      role="tab"
      aria-selected={active}
      aria-controls={`${id}-tab-panel`}
      id={`tab-${id}`}
      className="btn"
      style={{
        padding: '12px 24px',
        backgroundColor: 'transparent',
        border: 'none',
        borderBottom: active ? '4px solid var(--primary)' : '4px solid transparent',
        color: active ? 'var(--primary)' : 'var(--text-secondary)',
        fontWeight: '800',
        borderRadius: 0,
        fontSize: '1.1rem'
      }}
      onClick={() => onSelect(id)}
    >
      {children}
    </button>
  );
}

export const Home: React.FC<HomeProps> = ({ onSelectCourse, defaultSubTab = 'catalog' }) => {
  const { currentUser } = useAuth();
  const catalog = useCourseCatalog();
  const { handleSelectClass, handleCompleteTask } = useStudentActions();
  const [activeSubTab, setActiveSubTab] = useState<SubTab>(defaultSubTab);

  useEffect(() => {
    setActiveSubTab(defaultSubTab);
  }, [defaultSubTab]);

  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    setAllUsers(db.getUsers());

    if (currentUser && currentUser.role === 'STUDENT') {
      db.ensureWelcomeMission(currentUser.id);

      // Check if onboarding modal has been dismissed
      const onboardingKey = `lms_onboarding_done_${currentUser.id}`;
      if (!localStorage.getItem(onboardingKey)) {
        setShowOnboarding(true);
      }
    }
  }, [currentUser]);

  if (currentUser?.role === 'STUDENT' && !currentUser.rpgCharacter?.selectedClass) {
    return <CharacterCreator onSelectClass={handleSelectClass} />;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'left' }}>
      <HomeBanner
        onExplore={() => {
          setActiveSubTab('catalog');
          document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* MURAL DE AVISOS */}
      <AnnouncementBoard />

      {/* TABS: Catalog vs Evolution */}
      <div
        style={{
          display: 'flex',
          borderBottom: '2px solid var(--border)',
          marginBottom: '32px',
          gap: '8px'
        }}
        role="tablist"
      >
        <SubTabButton id="catalog" active={activeSubTab === 'catalog'} onSelect={setActiveSubTab}>
          <BookOpen size={18} /> Catálogo de Cursos
        </SubTabButton>
        {currentUser && (
          <SubTabButton id="evolution" active={activeSubTab === 'evolution'} onSelect={setActiveSubTab}>
            <Trophy size={18} style={{ color: 'var(--accent)' }} /> Minha Evolução & Feedbacks
          </SubTabButton>
        )}
      </div>

      {activeSubTab === 'catalog' && <CatalogView catalog={catalog} currentUser={currentUser} onSelectCourse={onSelectCourse} />}

      {activeSubTab === 'evolution' && currentUser && (
        <EvolutionView user={currentUser} students={allUsers.filter(u => u.role === 'STUDENT')} onCompleteTask={handleCompleteTask} />
      )}

      {/* ONBOARDING TUTORIAL MODAL (Entrega H) */}
      {showOnboarding && currentUser && (
        <OnboardingModal
          studentName={currentUser.name}
          character={currentUser.rpgCharacter}
          onClose={() => {
            if (currentUser) {
              localStorage.setItem(`lms_onboarding_done_${currentUser.id}`, 'true');
            }
            setShowOnboarding(false);
          }}
        />
      )}
    </div>
  );
};
