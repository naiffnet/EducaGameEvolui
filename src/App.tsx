import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SystemProvider } from './context/SystemContext';
import { getStartTab } from './config/navigation';
import type { TabId } from './config/tabs';
import type { RpgCharacter } from './types';
import { Header } from './components/Header';
import { MaintenanceGuard } from './components/MaintenanceGuard';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ActiveScreen } from './routes';
import { Login } from './pages/Login';
import { LevelUpModal } from './components/LevelUpModal';
import { HeroEventPlayer } from './components/HeroEventPlayer';
import { ToastProvider } from './components/EvolutionToast';
import { getStatGainForLevelUp } from './engine/EvolutionEngine';
import { artAgeFor } from './engine/ArtAge';
import { parseSchoolYear } from './engine/SkillMasteryEngine';
import { HeroAgeContext } from './context/heroAge';

const AppContent: React.FC = () => {
  const { currentUser, dailyLeveledUp, setDailyLeveledUp, initializing } = useAuth();
  const [levelUpChar, setLevelUpChar] = useState<{ char: RpgCharacter; stats: ReturnType<typeof getStatGainForLevelUp> } | null>(null);
  
  // Show level up modal when daily check detects a level up
  // Note: the actual level up was already processed by AuthContext.runDailyCheck
  // We just show the modal with the current character state and stat gains
  useEffect(() => {
    if (dailyLeveledUp && currentUser?.rpgCharacter) {
      setLevelUpChar({
        char: currentUser.rpgCharacter,
        stats: getStatGainForLevelUp(currentUser.rpgCharacter.selectedClass)
      });
      setDailyLeveledUp(false);
    }
  }, [dailyLeveledUp, currentUser, setDailyLeveledUp]);
  
  // Navigation states
  const [activeTab, setActiveTab] = useState<TabId>(() => (currentUser ? getStartTab(currentUser.role) : 'home'));
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  // Gaveta do menu no celular/tablet (no desktop o menu fica sempre à vista)
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  // Ao trocar de tela, começa do topo (no celular a página inteira rola)
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeTab, selectedCourseId]);

  // Ao trocar de perfil, vai para a tela inicial dele. Fica fora de useEffect para a tela do perfil anterior nem chegar a ser desenhada
  const role = currentUser?.role;
  const [tabRole, setTabRole] = useState(role);
  if (role !== tabRole) {
    setTabRole(role);
    if (role) {
      setSelectedCourseId(null);
      setActiveTab(getStartTab(role));
    }
  }

  if (initializing) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-primary)' }}>
        <h2>Carregando plataforma de ensino...</h2>
      </div>
    );
  }

  if (!currentUser) {
    return <Login />;
  }

  return (
    <HeroAgeContext.Provider value={artAgeFor(parseSchoolYear(currentUser.schoolClass))}>
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Structural Accessible Skip Link */}
      <a href="#main-content" className="sr-only" style={{ display: 'block', padding: '10px', background: 'var(--primary)', color: '#fff', textAlign: 'center' }}>
        Pular para o conteúdo principal
      </a>

      <Header
        onProfileClick={() => { setSelectedCourseId(null); setActiveTab('profile'); setMobileNavOpen(false); }}
        mobileNavOpen={mobileNavOpen}
        onToggleMobileNav={() => setMobileNavOpen(open => !open)}
      />

      <MaintenanceGuard>
        <DashboardLayout
          activeTab={activeTab}
          setActiveTab={(tab) => { setSelectedCourseId(null); setActiveTab(tab); }}
          mobileNavOpen={mobileNavOpen}
          onCloseMobileNav={closeMobileNav}
        >
          <ActiveScreen tab={activeTab} courseId={selectedCourseId} onSelectCourse={setSelectedCourseId} onNavigate={setActiveTab} />
        </DashboardLayout>
      </MaintenanceGuard>

      {/* Animações de recompensa pendentes do aluno */}
      {!levelUpChar && <HeroEventPlayer />}

      {/* Level Up Modal */}
      {levelUpChar && (
        <LevelUpModal
          character={levelUpChar.char}
          statsGained={levelUpChar.stats}
          onClose={() => setLevelUpChar(null)}
        />
      )}
    </div>
    </HeroAgeContext.Provider>
  );
};

function App() {
  return (
    <AuthProvider>
      <SystemProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </SystemProvider>
    </AuthProvider>
  );
}

export default App;
