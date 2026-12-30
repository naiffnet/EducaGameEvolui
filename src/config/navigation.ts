import {
  BookOpen, Building2, CalendarCheck, Castle, ChartBar, ClipboardCheck, Clock, Compass, DollarSign, Dumbbell, Ear, Edit3, Eye, Gamepad2, Gauge,
  GraduationCap, Handshake, LayoutDashboard, Library, LifeBuoy, ListChecks, Map as MapIcon, MessageSquare, Palmtree, ScrollText, SearchCheck, Settings, Shield, ShieldCheck,
  ShoppingBag, Sparkles, Swords, Terminal, User as UserIcon, Users,
  type LucideIcon,
} from 'lucide-react';
import type { User, UserRole } from '../types';
import { isTabEnabled, type ModuleId } from './modules';
import type { TabId } from './tabs';

export interface NavGroup {
  groupId: string;
  title: string;
  icon: LucideIcon;
  accentColor: string;
  /** Aba e o nome dela no menu deste perfil */
  items: [tab: TabId, label: string][];
}

/** Ícone de cada aba, igual em todos os perfis */
export const TAB_ICONS: Record<TabId, { icon: LucideIcon; color?: string }> = {
  'manager-panel': { icon: Gauge, color: 'var(--primary)' },
  adventure: { icon: Compass, color: 'var(--primary)' },
  island: { icon: Palmtree, color: 'var(--success)' },
  'hero-sheet': { icon: ScrollText, color: 'var(--accent)' },
  'class-team': { icon: Users, color: 'var(--success)' },
  training: { icon: Dumbbell, color: 'var(--success)' },
  'training-editor': { icon: ListChecks, color: 'var(--success)' },
  'master-notes': { icon: Eye, color: 'var(--accent)' },
  'guild-editor': { icon: Shield, color: 'var(--primary)' },
  'class-life': { icon: Handshake, color: 'var(--success)' },
  'season-map': { icon: MapIcon, color: 'var(--warning)' },
  'season-editor': { icon: MapIcon, color: 'var(--warning)' },
  'master-avatar': { icon: Castle, color: 'var(--primary)' },
  'study-goal': { icon: CalendarCheck, color: 'var(--accent)' },
  dashboard: { icon: LayoutDashboard },
  'hero-gallery': { icon: Sparkles, color: 'var(--warning)' },
  home: { icon: BookOpen },
  'subject-skills': { icon: Library, color: 'var(--success)' },
  'mission-board': { icon: ClipboardCheck, color: 'var(--accent)' },
  'skill-tree': { icon: Gamepad2, color: 'var(--primary)' },
  'boss-fight': { icon: Swords, color: 'var(--danger)' },
  'student-shop': { icon: ShoppingBag, color: 'var(--warning)' },
  'gamification-manual': { icon: BookOpen, color: 'var(--primary)' },
  'direct-messages': { icon: MessageSquare },
  'support-center': { icon: LifeBuoy, color: 'var(--primary)' },
  profile: { icon: UserIcon },
  'pedagogical-dashboard': { icon: Building2 },
  gradebook: { icon: ClipboardCheck },
  'skill-assessment': { icon: Library },
  attendance: { icon: Users },
  'attendance-follow-up': { icon: SearchCheck, color: 'var(--danger)' },
  're-enrollment': { icon: CalendarCheck },
  'user-management': { icon: Users },
  'academic-record': { icon: BookOpen },
  'course-editor': { icon: Edit3 },
  'mission-editor': { icon: Swords },
  'school-indicators': { icon: ChartBar, color: 'var(--success)' },
  'skill-catalog': { icon: Library, color: 'var(--primary)' },
  'school-schedule': { icon: Clock },
  'family-listening': { icon: Ear },
  financial: { icon: DollarSign },
  'client-modules': { icon: Building2, color: 'var(--primary)' },
  'maintenance-status': { icon: Settings },
  'system-logs': { icon: Terminal },
  'family-portal': { icon: Users },
};

const MASTER_MENU: NavGroup[] = [
  {
    groupId: 'master-platform', title: 'Master da Plataforma', icon: ShieldCheck, accentColor: 'var(--danger)',
    items: [
      ['client-modules', 'Módulos do Cliente'],
      ['maintenance-status', 'Status do Sistema'],
      ['pedagogical-dashboard', 'Painel Geral da Escola'],
    ],
  },
];

const MANAGEMENT_MENU: NavGroup[] = [
  {
    groupId: 'coord-academic', title: 'Coordenação Escolar', icon: Building2, accentColor: 'var(--primary)',
    items: [
      ['manager-panel', 'Painel do Gestor'],
      ['pedagogical-dashboard', 'Painel Geral da Escola'],
      ['school-indicators', 'Resultados e Indicadores'],
      ['attendance-follow-up', 'Busca Ativa'],
      ['re-enrollment', 'Encerramento e Rematrícula'],
      ['user-management', 'Gestão de Usuários'],
      ['academic-record', 'Prontuário Pedagógico'],
      ['gradebook', 'Visão Geral de Notas'],
      ['skill-assessment', 'Habilidades por Matéria'],
      ['skill-catalog', 'Catálogo BNCC'],
      ['attendance', 'Relatório de Frequência'],
      ['school-schedule', 'Jornada das Turmas'],
      ['study-goal', 'Meta de Estudo'],
      ['class-life', 'Líderes e Trocas'],
      ['family-listening', 'Escuta das Famílias'],
    ],
  },
  {
    groupId: 'coord-financial', title: 'Financeiro & Gestão', icon: DollarSign, accentColor: 'var(--success)',
    items: [
      ['financial', 'Módulo Financeiro'],
      ['course-editor', 'Grade Curricular'],
      ['hero-gallery', 'Salão dos Heróis'],
      ['gamification-manual', 'Manual Pedagógico'],
    ],
  },
  {
    groupId: 'coord-support', title: 'Ouvidoria & Suporte', icon: LifeBuoy, accentColor: 'var(--warning)',
    items: [
      ['support-center', 'Gestão de Ouvidoria'],
      ['direct-messages', 'Mensagens Diretas'],
      ['profile', 'Meu Perfil'],
    ],
  },
];

const MENUS: Record<UserRole, NavGroup[]> = {
  STUDENT: [
    {
      groupId: 'student-main', title: 'Espaço do Aluno', icon: GraduationCap, accentColor: 'var(--primary)',
      items: [
        ['adventure', 'Aventura'],
        ['island', 'Ilha do Reino'],
        ['mission-board', 'Quadro de Missões'],
        ['season-map', 'Mapa da Temporada'],
        ['training', 'Treino do Herói'],
        ['hero-sheet', 'Ficha do Herói'],
        ['class-team', 'Minha Turma'],
        ['home', 'Catálogo de Cursos'],
        ['subject-skills', 'Habilidades por Matéria'],
        ['dashboard', 'Minha Evolução'],
        ['hero-gallery', 'Salão dos Heróis'],
        ['skill-tree', 'Árvore de Habilidades'],
        ['student-shop', 'Loja de Recompensas'],
        ['gamification-manual', 'Manual Pedagógico'],
      ],
    },
    {
      groupId: 'student-support', title: 'Comunicação & Suporte', icon: MessageSquare, accentColor: 'var(--accent)',
      items: [
        ['direct-messages', 'Mensagens Diretas'],
        ['support-center', 'Ouvidoria & Denúncia'],
        ['profile', 'Meu Perfil RPG'],
      ],
    },
  ],
  INSTRUCTOR: [
    {
      groupId: 'instructor-teaching', title: 'Gestão Pedagógica', icon: GraduationCap, accentColor: 'var(--primary)',
      items: [
        ['pedagogical-dashboard', 'Painel Geral da Escola'],
        ['gradebook', 'Diário de Classe & Notas'],
        ['skill-assessment', 'Avaliação de Habilidades'],
        ['master-notes', 'Observação do Mestre'],
        ['attendance', 'Frequência & Presença'],
        ['attendance-follow-up', 'Busca Ativa'],
        ['user-management', 'Gestão de Alunos'],
        ['academic-record', 'Histórico Escolar'],
      ],
    },
    {
      groupId: 'instructor-creation', title: 'Cursos & Missões', icon: Swords, accentColor: 'var(--warning)',
      items: [
        ['course-editor', 'Editor de Cursos'],
        ['mission-editor', 'Editor de Missões'],
        ['guild-editor', 'Guildas'],
        ['class-life', 'Líderes e Trocas'],
        ['season-editor', 'Temporadas'],
        ['training-editor', 'Perguntas de Treino'],
        ['boss-fight', 'Boss Fight da Turma'],
        ['hero-gallery', 'Salão dos Heróis'],
        ['gamification-manual', 'Manual Pedagógico'],
      ],
    },
    {
      groupId: 'instructor-support', title: 'Comunicação & Sistema', icon: MessageSquare, accentColor: 'var(--success)',
      items: [
        ['direct-messages', 'Mensagens Diretas'],
        ['support-center', 'Central de Ouvidoria'],
        ['master-avatar', 'Meu Avatar de Mestre'],
        ['profile', 'Meu Perfil'],
      ],
    },
  ],
  COORDINATOR: MANAGEMENT_MENU,
  DIRECTOR: MANAGEMENT_MENU,
  ADMIN: [
    {
      groupId: 'admin-main', title: 'Administração Geral', icon: ShieldCheck, accentColor: 'var(--primary)',
      items: [
        ['manager-panel', 'Painel do Gestor'],
        ['user-management', 'Gestão de Usuários'],
        ['academic-record', 'Histórico dos Alunos'],
        ['gradebook', 'Diário de Classe'],
        ['skill-assessment', 'Avaliação de Habilidades'],
        ['master-notes', 'Observação do Mestre'],
        ['attendance', 'Frequência Escolar'],
        ['attendance-follow-up', 'Busca Ativa'],
        ['school-indicators', 'Resultados e Indicadores'],
        ['re-enrollment', 'Encerramento e Rematrícula'],
        ['skill-catalog', 'Catálogo BNCC'],
        ['school-schedule', 'Jornada das Turmas'],
        ['study-goal', 'Meta de Estudo'],
        ['family-listening', 'Escuta das Famílias'],
        ['financial', 'Gestão Financeira'],
      ],
    },
    {
      groupId: 'admin-courses', title: 'Conteúdo & Gameficação', icon: Gamepad2, accentColor: 'var(--warning)',
      items: [
        ['course-editor', 'Editor de Cursos'],
        ['mission-editor', 'Editor de Missões'],
        ['guild-editor', 'Guildas'],
        ['class-life', 'Líderes e Trocas'],
        ['season-editor', 'Temporadas'],
        ['training-editor', 'Perguntas de Treino'],
        ['boss-fight', 'Boss Fight da Turma'],
        ['hero-gallery', 'Salão dos Heróis'],
        ['gamification-manual', 'Manual Pedagógico'],
      ],
    },
    {
      groupId: 'admin-system', title: 'Suporte & Manutenção', icon: Terminal, accentColor: 'var(--success)',
      items: [
        ['direct-messages', 'Mensagens Diretas'],
        ['support-center', 'Central de Ouvidoria'],
        ['system-logs', 'Logs & Status'],
        ['profile', 'Meu Perfil'],
      ],
    },
  ],
  GUARDIAN: [
    {
      groupId: 'family-main', title: 'Acompanhamento Familiar', icon: Users, accentColor: 'var(--primary)',
      items: [
        ['family-portal', 'Portal da Família'],
        ['hero-gallery', 'Salão dos Heróis'],
        ['gamification-manual', 'Manual Pedagógico'],
        ['profile', 'Meu Perfil'],
      ],
    },
  ],
  MAINTENANCE: [
    {
      groupId: 'maintenance-main', title: 'Manutenção do Sistema', icon: Settings, accentColor: 'var(--warning)',
      items: [
        ['maintenance-status', 'Status do Sistema'],
        ['client-modules', 'Módulos do Cliente'],
        ['system-logs', 'Logs do Sistema'],
        ['home', 'Visualizar Catálogo'],
        ['profile', 'Meu Perfil'],
      ],
    },
  ],
};

/** Atalhos do aluno no menu de baixo do celular */
export const STUDENT_BOTTOM_NAV: NavGroup['items'] = [
  ['adventure', 'Aventura'],
  ['mission-board', 'Quests'],
  ['hero-sheet', 'Herói'],
  ['class-team', 'Turma'],
];

/** A master vê todos os módulos, contratados ou não */
export const canOpenTab = (user: User, enabledModules: ModuleId[] | undefined, tab: TabId) =>
  !!user.isMaster || isTabEnabled(enabledModules, tab);

/** Menu do perfil, sem as abas dos módulos que o cliente não contratou */
export function getNavGroups(user: User, enabledModules: ModuleId[] | undefined): NavGroup[] {
  const menu = user.role === 'ADMIN' && user.isMaster ? [...MASTER_MENU, ...MENUS.ADMIN] : MENUS[user.role] ?? [];
  return menu
    .map(g => ({ ...g, items: g.items.filter(([tab]) => canOpenTab(user, enabledModules, tab)) }))
    .filter(g => g.items.length > 0);
}

/** Tela que abre ao entrar com cada perfil */
export function getStartTab(role: UserRole): TabId {
  switch (role) {
    case 'STUDENT': return 'adventure';
    case 'MAINTENANCE': return 'maintenance-status';
    case 'GUARDIAN': return 'family-portal';
    case 'COORDINATOR':
    case 'DIRECTOR':
    case 'ADMIN': return 'manager-panel';
    default: return 'home';
  }
}
