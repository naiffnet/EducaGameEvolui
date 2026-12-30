/**
 * Telas do app, uma por aba. Id novo aqui obriga a criar a tela (routes.tsx) e o ícone do menu
 * (navigation.ts): sem eles, o projeto não compila.
 */
export type TabId =
  | 'manager-panel' | 'client-modules' | 'dashboard' | 'home' | 'family-portal' | 'pedagogical-dashboard'
  | 'attendance-follow-up' | 'school-indicators' | 're-enrollment' | 'skill-catalog' | 'school-schedule'
  | 'family-listening' | 'skill-tree' | 'hero-gallery' | 'subject-skills' | 'skill-assessment'
  | 'student-shop' | 'boss-fight' | 'gamification-manual' | 'support-center'
  | 'course-editor' | 'user-management' | 'gradebook' | 'financial' | 'direct-messages' | 'attendance'
  | 'mission-editor' | 'mission-board' | 'academic-record' | 'maintenance-status' | 'system-logs'
  | 'profile' | 'adventure' | 'hero-sheet' | 'class-team' | 'training' | 'training-editor' | 'master-notes' | 'guild-editor' | 'class-life' | 'season-map' | 'season-editor' | 'study-goal' | 'master-avatar' | 'island';
