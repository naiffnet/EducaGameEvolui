import { lazy, Suspense, type ReactNode } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { getModuleForTab } from './config/modules';
import { canOpenTab } from './config/navigation';
import type { TabId } from './config/tabs';
import { useAuth } from './context/AuthContext';
import { useSystem } from './context/SystemContext';

// Cada tela é um arquivo à parte, baixado só quando ela é aberta
const ClientModules = lazy(() => import('./pages/Maintenance/ClientModules').then(m => ({ default: m.ClientModules })));
const Adventure = lazy(() => import('./pages/Student/Adventure').then(m => ({ default: m.Adventure })));
const IslandScreen = lazy(() => import('./pages/Student/Island').then(m => ({ default: m.IslandScreen })));
const HeroSheet = lazy(() => import('./pages/Student/HeroSheet').then(m => ({ default: m.HeroSheet })));
const Training = lazy(() => import('./pages/Student/Training').then(m => ({ default: m.Training })));
const TrainingEditor = lazy(() => import('./pages/Instructor/TrainingEditor').then(m => ({ default: m.TrainingEditor })));
const MasterNotes = lazy(() => import('./pages/Instructor/MasterNotes').then(m => ({ default: m.MasterNotes })));
const GuildEditor = lazy(() => import('./pages/Instructor/GuildEditor').then(m => ({ default: m.GuildEditor })));
const ClassLife = lazy(() => import('./pages/Instructor/ClassLife').then(m => ({ default: m.ClassLife })));
const SeasonMap = lazy(() => import('./pages/Student/SeasonMap').then(m => ({ default: m.SeasonMap })));
const SeasonEditor = lazy(() => import('./pages/Instructor/SeasonEditor').then(m => ({ default: m.SeasonEditor })));
const StudyGoalEditor = lazy(() => import('./pages/Management/StudyGoalEditor').then(m => ({ default: m.StudyGoalEditor })));
const MasterAvatarEditor = lazy(() => import('./pages/Instructor/MasterAvatarEditor').then(m => ({ default: m.MasterAvatarEditor })));
const Team = lazy(() => import('./pages/Student/Team').then(m => ({ default: m.Team })));
const Home = lazy(() => import('./pages/Student/Home').then(m => ({ default: m.Home })));
const CoursePlayer = lazy(() => import('./pages/Student/CoursePlayer').then(m => ({ default: m.CoursePlayer })));
const AcademicHistory = lazy(() => import('./pages/Student/AcademicHistory').then(m => ({ default: m.AcademicHistory })));
const CourseEditor = lazy(() => import('./pages/Admin/CourseEditor').then(m => ({ default: m.CourseEditor })));
const UserManagement = lazy(() => import('./pages/Admin/UserManagement').then(m => ({ default: m.UserManagement })));
const GradeBook = lazy(() => import('./pages/Admin/GradeBook').then(m => ({ default: m.GradeBook })));
const ManagerPanel = lazy(() => import('./pages/Management/ManagerPanel').then(m => ({ default: m.ManagerPanel })));
const Financial = lazy(() => import('./pages/Admin/Financial').then(m => ({ default: m.Financial })));
const Attendance = lazy(() => import('./pages/Instructor/Attendance').then(m => ({ default: m.Attendance })));
const MissionEditor = lazy(() => import('./pages/Instructor/MissionEditor').then(m => ({ default: m.MissionEditor })));
const MissionBoard = lazy(() => import('./components/MissionBoard').then(m => ({ default: m.MissionBoard })));
const DirectMessaging = lazy(() => import('./components/DirectMessaging').then(m => ({ default: m.DirectMessaging })));
const FamilyPortal = lazy(() => import('./pages/Guardian/FamilyPortal').then(m => ({ default: m.FamilyPortal })));
const PedagogicalDashboard = lazy(() => import('./pages/Management/PedagogicalDashboard').then(m => ({ default: m.PedagogicalDashboard })));
const AttendanceFollowUp = lazy(() => import('./pages/Management/AttendanceFollowUp').then(m => ({ default: m.AttendanceFollowUp })));
const SchoolIndicators = lazy(() => import('./pages/Management/SchoolIndicators').then(m => ({ default: m.SchoolIndicators })));
const ReEnrollment = lazy(() => import('./pages/Management/ReEnrollment').then(m => ({ default: m.ReEnrollment })));
const SkillCatalogEditor = lazy(() => import('./pages/Management/SkillCatalogEditor').then(m => ({ default: m.SkillCatalogEditor })));
const SchoolScheduleEditor = lazy(() => import('./pages/Management/SchoolScheduleEditor').then(m => ({ default: m.SchoolScheduleEditor })));
const FamilyListening = lazy(() => import('./pages/Management/FamilyListening').then(m => ({ default: m.FamilyListening })));
const SkillTree = lazy(() => import('./components/SkillTree').then(m => ({ default: m.SkillTree })));
const SubjectSkills = lazy(() => import('./pages/Student/SubjectSkills').then(m => ({ default: m.SubjectSkills })));
const HeroGallery = lazy(() => import('./pages/HeroGallery').then(m => ({ default: m.HeroGallery })));
const SkillAssessmentPage = lazy(() => import('./pages/Instructor/SkillAssessment').then(m => ({ default: m.SkillAssessmentPage })));
const Shop = lazy(() => import('./components/Shop').then(m => ({ default: m.Shop })));
const ClassBossFight = lazy(() => import('./components/ClassBossFight').then(m => ({ default: m.ClassBossFight })));
const GamificationManual = lazy(() => import('./components/GamificationManual').then(m => ({ default: m.GamificationManual })));
const SupportCenter = lazy(() => import('./components/SupportCenter').then(m => ({ default: m.SupportCenter })));
const SystemStatus = lazy(() => import('./pages/Maintenance/SystemStatus').then(m => ({ default: m.SystemStatus })));
const Profile = lazy(() => import('./pages/Profile').then(m => ({ default: m.Profile })));

/** Tela de cada aba */
const SCREENS: Record<TabId, (onSelectCourse: (id: string) => void, onNavigate: (tab: TabId) => void) => ReactNode> = {
  adventure: (open, go) => <Adventure onSelectCourse={open} onNavigate={go} />,
  island: (_, go) => <IslandScreen onNavigate={go} />,
  'hero-sheet': (_, go) => <HeroSheet onNavigate={go} />,
  'class-team': () => <Team />,
  training: (_, go) => <Training onNavigate={go} />,
  'training-editor': () => <TrainingEditor />,
  'master-notes': () => <MasterNotes />,
  'guild-editor': () => <GuildEditor />,
  'class-life': () => <ClassLife />,
  'season-map': (_, go) => <SeasonMap onNavigate={go} />,
  'season-editor': () => <SeasonEditor />,
  'study-goal': () => <StudyGoalEditor />,
  'master-avatar': () => <MasterAvatarEditor />,
  'manager-panel': (_, go) => <ManagerPanel onNavigate={go} />,
  'client-modules': () => <ClientModules />,
  dashboard: open => <Home onSelectCourse={open} defaultSubTab="evolution" />,
  home: open => <Home onSelectCourse={open} defaultSubTab="catalog" />,
  'family-portal': () => <FamilyPortal />,
  'pedagogical-dashboard': () => <PedagogicalDashboard />,
  'attendance-follow-up': () => <AttendanceFollowUp />,
  'school-indicators': () => <SchoolIndicators />,
  're-enrollment': () => <ReEnrollment />,
  'skill-catalog': () => <SkillCatalogEditor />,
  'school-schedule': () => <SchoolScheduleEditor />,
  'family-listening': () => <FamilyListening />,
  'skill-tree': () => <SkillTree />,
  'hero-gallery': () => <HeroGallery />,
  'subject-skills': () => <SubjectSkills />,
  'skill-assessment': () => <SkillAssessmentPage />,
  'student-shop': () => <Shop />,
  'boss-fight': () => <ClassBossFight />,
  'gamification-manual': (_, go) => <GamificationManual onNavigate={go} />,
  'support-center': () => <SupportCenter />,
  'course-editor': () => <CourseEditor />,
  'user-management': () => <UserManagement />,
  gradebook: () => <GradeBook />,
  financial: () => <Financial />,
  'direct-messages': () => <DirectMessaging />,
  attendance: () => <Attendance />,
  'mission-editor': () => <MissionEditor />,
  'mission-board': () => <MissionBoard />,
  'academic-record': () => <AcademicHistory />,
  'maintenance-status': () => <SystemStatus />,
  'system-logs': () => <SystemStatus />,
  profile: () => <Profile />,
};

interface ActiveScreenProps {
  tab: TabId;
  /** Curso aberto: ocupa o lugar da aba */
  courseId: string | null;
  onSelectCourse: (id: string | null) => void;
  onNavigate: (tab: TabId) => void;
}

/** Tela aberta: o curso, a aba do menu ou o aviso de módulo não contratado. */
export function ActiveScreen({ tab, courseId, onSelectCourse, onNavigate }: ActiveScreenProps) {
  const { currentUser } = useAuth();
  const { config } = useSystem();

  const renderScreen = () => {
    if (courseId) return <CoursePlayer courseId={courseId} onBack={() => onSelectCourse(null)} />;
    if (currentUser && !canOpenTab(currentUser, config.enabledModules, tab)) {
      return (
        <div role="status" style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>
          <h2 className="text-main">Módulo não disponível</h2>
          <p>O módulo <strong>{getModuleForTab(tab)?.label}</strong> não está habilitado para esta instituição.</p>
        </div>
      );
    }
    return SCREENS[tab](onSelectCourse, onNavigate);
  };

  return (
    <ErrorBoundary resetKey={courseId ?? tab}>
      <Suspense fallback={<p role="status" style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>Carregando tela…</p>}>
        {renderScreen()}
      </Suspense>
    </ErrorBoundary>
  );
}
