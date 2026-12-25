/** Skill unlock table per class per level */
const CLASS_SKILL_MAP: Record<string, Record<number, string>> = {
  MAGE: { 2: 'Teleporte Flexbox', 3: 'Fórmula de Grid' },
  WARRIOR: { 2: 'Escudo de Estados', 3: 'Loop Supremo' },
  RANGER: { 2: 'Flecha de Asserções', 3: 'Sentinela de Testes' },
  NECROMANCER: { 2: 'Luneta Virtual', 3: 'Constelação de Dados' },
  QUEEN: { 2: 'Comando Inspirador', 3: 'Ordem Real' },
  SCHOLAR: { 2: 'Análise Profunda', 3: 'Sabedoria Arcana' },
  SMITH: { 2: 'Martelo Refatorador', 3: 'Forja de Algoritmos' },
  PYROMANCER: { 2: 'Chama da Inovação', 3: 'Explosão Criativa' },
  PIRATE: { 2: 'Navegação Ágil', 3: 'Tesouro Escondido' },
  JESTER: { 2: 'Truque Mágico', 3: 'Ilusão de Classe' },
  CHAMPION: { 2: 'Aura do Herói', 3: 'Brilho do Destino' },
};

/** Get the skill to unlock for a class at the new level */
export function getSkillForLevel(rpgClass: string | null, newLevel: number): string {
  if (!rpgClass) return `Sabedoria Lv. ${newLevel}`;
  const classSkills = CLASS_SKILL_MAP[rpgClass];
  return classSkills?.[newLevel] || `${rpgClass === 'MAGE' ? 'Encantamento' : rpgClass === 'WARRIOR' ? 'Treinamento' : 'Aprimoramento'} Lv. ${newLevel}`;
}
