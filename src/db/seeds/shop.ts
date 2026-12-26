import type { SkillNode, InventoryItem } from '../../types';

export const INITIAL_SKILL_NODES: SkillNode[] = [
  // WARRIOR / Cruzado
  { id: 'skill-warrior-1', className: 'WARRIOR', title: 'Foco Inabalável', description: 'Ganha +15% de XP bônus em tarefas concluídas dentro do prazo.', requiredLevel: 1, iconName: 'Shield', category: 'PASSIVE', effect: '+15% XP no prazo' },
  { id: 'skill-warrior-2', className: 'WARRIOR', title: 'Arrancada Final', description: 'Anima a turma a estudar unida na reta final contra o Chefão.', requiredLevel: 2, iconName: 'Flame', category: 'ACTIVE', effect: 'Espírito de equipe' },
  { id: 'skill-warrior-3', className: 'WARRIOR', title: 'Aura do Guardião', description: 'Protege a sequência da turma em dias de baixa frequência.', requiredLevel: 4, iconName: 'Award', category: 'ULTIMATE', effect: 'Proteção de Streak' },

  // MAGE / Arcanista
  { id: 'skill-mage-1', className: 'MAGE', title: 'Mente Analítica', description: 'Ganha +20 Moedas de estudo ao gabaritar exercícios.', requiredLevel: 1, iconName: 'BookOpen', category: 'PASSIVE', effect: '+20 Moedas em Nota 10' },
  { id: 'skill-mage-2', className: 'MAGE', title: 'Faísca de Ideias', description: 'Concede +10 XP bônus ao responder perguntas em sala.', requiredLevel: 2, iconName: 'Zap', category: 'ACTIVE', effect: '+10 XP em respostas' },

  // QUEEN / Soberana
  { id: 'skill-queen-1', className: 'QUEEN', title: 'Comando Inspirador', description: 'Aumenta o XP recebido pelos colegas de equipe em missões em grupo.', requiredLevel: 1, iconName: 'Crown', category: 'PASSIVE', effect: '+10% XP na Turma' },
  { id: 'skill-queen-2', className: 'QUEEN', title: 'Aura Real', description: 'Restaura a vida do Chefão da Turma em 10% a favor da sala.', requiredLevel: 3, iconName: 'Sparkles', category: 'ULTIMATE', effect: 'Bônus Coletivo' },

  // PIRATE / Navegador
  { id: 'skill-pirate-1', className: 'PIRATE', title: 'Navegação Ágil', description: 'Permite entregar missões com até 24h de tolerância sem perda de bônus.', requiredLevel: 1, iconName: 'Anchor', category: 'PASSIVE', effect: 'Tolerância +24h' },
  { id: 'skill-pirate-2', className: 'PIRATE', title: 'Rota Secreta', description: 'Causa dano crítico duplo no Chefão da Turma ao entregar Missão Blitz.', requiredLevel: 2, iconName: 'Swords', category: 'ACTIVE', effect: 'Dano Crítico x2' },
];

export const INITIAL_INVENTORY_ITEMS: InventoryItem[] = [
  { id: 'item-title-1', name: 'Título: Mestre dos Códigos', category: 'title', description: 'Exibe o título "Mestre dos Códigos" no perfil.', cost: 100, iconName: 'Sparkles', rarity: 'RARE', value: 'Mestre dos Códigos' },
  { id: 'item-title-2', name: 'Título: Guardião do Saber', category: 'title', description: 'Exibe o título lendário "Guardião do Saber".', cost: 250, iconName: 'Crown', rarity: 'LEGENDARY', value: 'Guardião do Saber' },
  { id: 'item-avatar-1', name: 'Avatar: Dragão Lendário', category: 'avatar', description: 'Ícone de perfil exclusivo de Dragão.', cost: 150, iconName: 'Zap', rarity: 'EPIC', value: '🐉' },
  { id: 'item-avatar-2', name: 'Avatar: Fênix Estelar', category: 'avatar', description: 'Ícone de perfil exclusivo de Fênix.', cost: 200, iconName: 'Flame', rarity: 'LEGENDARY', value: '🦅' },
  { id: 'item-boost-1', name: 'Frasco de XP Duplo (1d)', category: 'xp_boost', description: 'Dobra o XP ganho em todas as aulas por 24 horas.', cost: 80, iconName: 'Zap', rarity: 'COMMON', value: '2x' },
];
