import type { Season } from '../../types';
import { startOfWeek, toISODate } from '../../lib/dates';

const twoWeeksAgo = () => toISODate(new Date(startOfWeek().getTime() - 14 * 24 * 60 * 60 * 1000));

/** Temporada de demonstração, na terceira semana */
export const INITIAL_SEASONS: Season[] = [{
  id: 'season-seed-1', title: 'A Cidade das Mil Peças', subject: 'MATEMATICA', schoolClass: '9º Ano A', startsOn: twoWeeksAgo(), weeks: 7,
  authorId: 'user-instructor', authorName: 'Prof. Marcos Paulo', createdAt: '2026-07-20T12:00:00.000Z',
  chapters: [
    { id: 'c1', title: 'O chamado', story: 'A prefeitura de uma cidade feita de peças encaixadas pede ajuda: ninguém lembra mais como as peças se repetem. A turma aceita o convite.' },
    { id: 'c2', title: 'A oficina', story: 'Na oficina, cada peça serve em muitos lugares. Encontrar o que se repete é o primeiro passo para reconstruir a cidade.', missionId: 'mission-seed-common-1' },
    { id: 'c3', title: 'A torre dos expoentes', story: 'A torre dobra de altura a cada andar. Para saber onde ela termina, será preciso pensar em potências.' },
    { id: 'c4', title: 'A ponte', story: 'Uma ponte em forma de parábola liga os dois lados da cidade. Quem descobre onde ela toca o chão?' },
    { id: 'c5', title: 'O retorno', story: 'A cidade volta a funcionar, e a turma mostra aos visitantes tudo o que descobriu.' },
  ],
}];
