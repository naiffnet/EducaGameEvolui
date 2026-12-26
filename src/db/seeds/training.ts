import type { TrainingQuestion } from '../../types';

const question = (n: number, skillId: string, prompt: string, options: string[], answer: number, explanation: string): TrainingQuestion => ({
  id: `training-seed-${n}`, skillId, prompt, options, answer, explanation,
  authorId: 'user-instructor', authorName: 'Prof. Marcos Paulo', createdAt: '2026-07-20T12:00:00.000Z',
});

/** Perguntas de treino de demonstração (9º ano) */
export const INITIAL_TRAINING_QUESTIONS: TrainingQuestion[] = [
  question(1, 'sk-ef9-matematica-1', 'Quanto é 2³ × 2²?', ['2⁵ = 32', '2⁶ = 64', '4⁵ = 1.024'], 0, 'Com bases iguais, repetimos a base e somamos os expoentes: 3 + 2 = 5.'),
  question(2, 'sk-ef9-matematica-1', 'O que significa 9 elevado a ½?', ['A metade de 9', 'A raiz quadrada de 9', '9 dividido por 0,5'], 1, 'O expoente ½ indica raiz quadrada: √9 = 3.'),
  question(3, 'sk-ef9-matematica-2', 'Quais são as soluções de x² − 9 = 0?', ['Só 3', '3 e −3', '9 e −9'], 1, 'x² = 9. Tanto 3² quanto (−3)² dão 9.'),
  question(4, 'sk-ef9-portugues-1', 'Em um artigo de opinião, o que é a tese?', ['O tema do texto', 'A posição que o autor defende', 'Um exemplo usado pelo autor'], 1, 'A tese é a opinião defendida; os argumentos servem para sustentá-la.'),
  question(5, 'sk-ef9-portugues-2', 'Em "Estudei, mas não entendi", a palavra "mas" indica:', ['Oposição', 'Soma', 'Causa'], 0, '"Mas" é uma conjunção adversativa: liga ideias que se opõem.'),
  question(6, 'sk-ef9-ciencias-1', 'Que partículas ficam no núcleo do átomo?', ['Prótons e nêutrons', 'Prótons e elétrons', 'Só elétrons'], 0, 'Os elétrons ficam na eletrosfera, ao redor do núcleo.'),
];
