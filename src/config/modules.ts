/**
 * Módulos contratáveis da plataforma. Cada cliente (escola, cursinho, curso livre…) recebe só o
 * que contratou: os itens de menu e as telas dos módulos desligados somem para todos os perfis.
 *
 * Telas essenciais (início, catálogo, perfil, gestão de usuários e manutenção) não pertencem a
 * nenhum módulo e ficam sempre disponíveis.
 */

import type { TabId } from './tabs';

export type ModuleId =
  | 'rpg_heroes' | 'skill_tree' | 'subject_skills' | 'missions' | 'boss_fight' | 'shop'
  | 'course_editor' | 'gradebook' | 'attendance' | 'financial' | 'family_portal'
  | 'pedagogical_panel' | 'messages' | 'support_center' | 'manual' | 'full_time' | 'island';

export interface PlatformModule {
  id: ModuleId;
  label: string;
  description: string;
  category: 'Gamificação' | 'Pedagógico' | 'Gestão' | 'Comunicação';
  /** Abas (ids de navegação) que pertencem a este módulo */
  tabs: TabId[];
}

export const PLATFORM_MODULES: PlatformModule[] = [
  { id: 'rpg_heroes', category: 'Gamificação', label: 'Heróis e evolução RPG', description: 'Salão dos Heróis, quiz de personalidade e evolução visual por nível.', tabs: ['hero-gallery', 'master-avatar'] },
  { id: 'skill_tree', category: 'Gamificação', label: 'Árvore de Habilidades por classe', description: 'Símbolos do herói liberados por nível, com ideias de estudo.', tabs: ['skill-tree'] },
  { id: 'missions', category: 'Gamificação', label: 'Missões', description: 'Quadro de missões do aluno e editor de missões do professor.', tabs: ['mission-board', 'mission-editor', 'guild-editor', 'class-life', 'season-map', 'season-editor'] },
  { id: 'island', category: 'Gamificação', label: 'Ilha do ano escolar', description: 'Um lugar para cada matéria, com objetos ligados ao que se estuda no ano. Por enquanto, do 5º ao 9º ano.', tabs: ['island'] },
  { id: 'boss_fight', category: 'Gamificação', label: 'Boss Fight da turma', description: 'Batalha cooperativa da turma contra um chefe.', tabs: ['boss-fight'] },
  { id: 'shop', category: 'Gamificação', label: 'Loja de recompensas', description: 'Itens e recompensas comprados com moedas.', tabs: ['student-shop'] },
  { id: 'subject_skills', category: 'Pedagógico', label: 'Habilidades por matéria', description: 'Trilhas por disciplina e ano, avaliadas pelo professor, com códigos e competências da BNCC.', tabs: ['subject-skills', 'skill-assessment', 'skill-catalog', 'training', 'training-editor', 'master-notes'] },
  { id: 'course_editor', category: 'Pedagógico', label: 'Editor de cursos', description: 'Criação de cursos, aulas e grade curricular.', tabs: ['course-editor'] },
  { id: 'gradebook', category: 'Pedagógico', label: 'Diário, notas e histórico', description: 'Diário de classe por bimestre, resultado final, indicadores e histórico escolar.', tabs: ['gradebook', 'academic-record', 'school-indicators', 're-enrollment'] },
  { id: 'attendance', category: 'Pedagógico', label: 'Frequência', description: 'Chamada, faltas justificadas e busca ativa de alunos infrequentes.', tabs: ['attendance', 'attendance-follow-up'] },
  { id: 'pedagogical_panel', category: 'Pedagógico', label: 'Painel pedagógico', description: 'Visão geral da escola para coordenação e professores.', tabs: ['pedagogical-dashboard'] },
  { id: 'manual', category: 'Pedagógico', label: 'Manual pedagógico', description: 'Guia da gamificação para alunos, famílias e equipe.', tabs: ['gamification-manual'] },
  { id: 'full_time', category: 'Gestão', label: 'Jornada e tempo integral', description: 'Turno e horas de cada turma, oficinas e projetos da jornada ampliada.', tabs: ['school-schedule'] },
  { id: 'financial', category: 'Gestão', label: 'Financeiro', description: 'Mensalidades, contas a pagar, fluxo de caixa e inadimplência.', tabs: ['financial'] },
  { id: 'family_portal', category: 'Comunicação', label: 'Portal da família', description: 'Acompanhamento pelos responsáveis e escuta das famílias.', tabs: ['family-portal', 'family-listening'] },
  { id: 'messages', category: 'Comunicação', label: 'Mensagens diretas', description: 'Conversas entre alunos, professores e famílias.', tabs: ['direct-messages'] },
  { id: 'support_center', category: 'Comunicação', label: 'Ouvidoria e denúncia', description: 'Canal de ouvidoria, inclusive anônimo.', tabs: ['support-center'] },
];

export const ALL_MODULE_IDS: ModuleId[] = PLATFORM_MODULES.map(m => m.id);

interface ModulePreset { id: string; label: string; description: string; modules: ModuleId[] }

export const MODULE_PRESETS: ModulePreset[] = [
  { id: 'escola', label: 'Escola completa', description: 'Educação Básica com famílias, notas, frequência e gamificação completa.', modules: ALL_MODULE_IDS },
  {
    id: 'cursinho', label: 'Cursinho / pré-vestibular', description: 'Foco em desempenho, habilidades e missões; sem portal da família.',
    modules: ['rpg_heroes', 'missions', 'boss_fight', 'shop', 'subject_skills', 'course_editor', 'gradebook', 'attendance', 'pedagogical_panel', 'manual', 'financial', 'messages', 'support_center'],
  },
  {
    id: 'curso_livre', label: 'Curso livre', description: 'Cursos on-line com gamificação leve e financeiro.',
    modules: ['rpg_heroes', 'missions', 'shop', 'course_editor', 'manual', 'financial', 'messages'],
  },
  {
    id: 'gamificacao', label: 'Só gamificação', description: 'Camada RPG sobre o sistema acadêmico que a escola já usa.',
    modules: ['rpg_heroes', 'skill_tree', 'missions', 'boss_fight', 'shop', 'subject_skills', 'manual'],
  },
];

/** `undefined` = configuração antiga, sem restrição: tudo ligado. */
export function isModuleEnabled(enabled: ModuleId[] | undefined, id: ModuleId): boolean {
  return !enabled || enabled.includes(id);
}

export function getModuleForTab(tab: TabId): PlatformModule | undefined {
  return PLATFORM_MODULES.find(m => m.tabs.includes(tab));
}

/** Aba liberada se não pertence a nenhum módulo ou se o módulo dela está ligado. */
export function isTabEnabled(enabled: ModuleId[] | undefined, tab: TabId): boolean {
  const mod = getModuleForTab(tab);
  return !mod || isModuleEnabled(enabled, mod.id);
}
