import React, { useEffect, useState } from 'react';
import type { TabId } from '../config/tabs';
import { useAuth } from '../context/AuthContext';
import { useMediaQuery, MOBILE_NAV_QUERY } from '../hooks/useMediaQuery';
import { BottomNav } from './BottomNav';
import { Sidebar } from './sidebar/Sidebar';

interface DashboardLayoutProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  /** Celular/tablet: a gaveta do menu está aberta */
  mobileNavOpen?: boolean;
  onCloseMobileNav?: () => void;
  children: React.ReactNode;
}

/** Menu lateral e a tela aberta ao lado. */
export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  activeTab,
  setActiveTab,
  mobileNavOpen = false,
  onCloseMobileNav,
  children
}) => {
  const { currentUser } = useAuth();
  const isMobile = useMediaQuery(MOBILE_NAV_QUERY);

  // Preferência do modo só ícones (vale no desktop; na gaveta do celular o menu aparece sempre completo)
  const [collapsedPreference, setIsSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('lms_sidebar_collapsed') === 'true';
  });
  const isSidebarCollapsed = collapsedPreference && !isMobile;

  // Voltou para a tela larga: a gaveta não fica "aberta" escondida
  useEffect(() => {
    if (!isMobile && mobileNavOpen) onCloseMobileNav?.();
  }, [isMobile, mobileNavOpen, onCloseMobileNav]);

  if (!currentUser) return <>{children}</>;

  const showBottomNav = isMobile && currentUser.role === 'STUDENT';

  const toggleSidebar = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem('lms_sidebar_collapsed', String(next));
      return next;
    });
  };

  return (
    <div className={`dashboard-grid ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        user={currentUser}
        activeTab={activeTab}
        onSelect={tab => { setActiveTab(tab); onCloseMobileNav?.(); }}
        collapsed={isSidebarCollapsed}
        onToggleCollapsed={toggleSidebar}
        isMobile={isMobile}
        drawerOpen={isMobile && mobileNavOpen}
        onCloseDrawer={onCloseMobileNav}
      />

      {/* Main Content Viewport */}
      <main id="main-content" className={`app-main ${showBottomNav ? 'with-bottom-nav' : ''}`}>
        {children}
      </main>

      {showBottomNav && <BottomNav user={currentUser} activeTab={activeTab} onSelect={setActiveTab} />}
    </div>
  );
};
