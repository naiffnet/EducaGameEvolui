import type { SkillNode } from '../../types';

/** Símbolos do herói liberados por nível. Não dão XP, moedas nem prazo: cada um traz uma ideia de estudo */
export const INITIAL_SKILL_NODES: SkillNode[] = [
  // WARRIOR / Cruzado
  { id: 'skill-warrior-1', className: 'WARRIOR', title: 'Foco Inabalável', description: 'O herói que termina o que começa.', requiredLevel: 1, iconName: 'Shield', category: 'PASSIVE', effect: 'Comece a missão no dia em que ela chegar.' },
  { id: 'skill-warrior-2', className: 'WARRIOR', title: 'Arrancada Final', description: 'O herói que anima a turma na reta final contra o chefão.', requiredLevel: 2, iconName: 'Flame', category: 'ACTIVE', effect: 'Convide um colega para revisar a matéria com você.' },
  { id: 'skill-warrior-3', className: 'WARRIOR', title: 'Aura do Guardião', description: 'O herói que inspira a turma a manter o ritmo de estudo.', requiredLevel: 4, iconName: 'Award', category: 'ULTIMATE', effect: 'Combine com a guilda um dia fixo para estudar.' },

  // MAGE / Arcanista
  { id: 'skill-mage-1', className: 'MAGE', title: 'Mente Analítica', description: 'O herói que procura entender onde errou.', requiredLevel: 1, iconName: 'BookOpen', category: 'PASSIVE', effect: 'Refaça uma questão que você errou, sem olhar a resposta.' },
  { id: 'skill-mage-2', className: 'MAGE', title: 'Faísca de Ideias', description: 'O herói que transforma dúvidas em perguntas.', requiredLevel: 2, iconName: 'Zap', category: 'ACTIVE', effect: 'Leve uma pergunta para a próxima aula.' },

  // QUEEN / Soberana
  { id: 'skill-queen-1', className: 'QUEEN', title: 'Comando Inspirador', description: 'O herói que faz todos participarem.', requiredLevel: 1, iconName: 'Crown', category: 'PASSIVE', effect: 'No trabalho em grupo, pergunte a opinião de quem falou menos.' },
  { id: 'skill-queen-2', className: 'QUEEN', title: 'Aura Real', description: 'O herói que cuida da turma inteira.', requiredLevel: 3, iconName: 'Sparkles', category: 'ULTIMATE', effect: 'Elogie algo que um colega fez bem.' },

  // PIRATE / Navegador
  { id: 'skill-pirate-1', className: 'PIRATE', title: 'Navegação Ágil', description: 'O herói que planeja a viagem antes de partir.', requiredLevel: 1, iconName: 'Anchor', category: 'PASSIVE', effect: 'Anote os prazos da semana e escolha por onde começar.' },
  { id: 'skill-pirate-2', className: 'PIRATE', title: 'Rota Secreta', description: 'O herói que tenta outro caminho quando o primeiro não dá certo.', requiredLevel: 2, iconName: 'Swords', category: 'ACTIVE', effect: 'Tente resolver o mesmo problema de outro jeito.' },
];
