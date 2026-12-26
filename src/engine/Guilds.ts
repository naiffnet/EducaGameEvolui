import type { Guild, User } from '../types';
import { startOfWeek } from '../lib/dates';

/**
 * Guildas: grupos pequenos em que cada um tem um papel, e os papéis rodam toda semana. Grupos de 3 a 5
 * com meta comum e responsabilidade de cada um são a forma mais estudada de aprendizagem colaborativa
 * (EEF). As guildas não competem entre si: não há pontos nem classificação.
 */
export const GUILD_MIN = 3;
export const GUILD_MAX = 5;
const ANIMALS = [['🦉', 'Corujas'], ['🐺', 'Lobos'], ['🦊', 'Raposas'], ['🐢', 'Tartarugas'], ['🦅', 'Águias'], ['🐬', 'Golfinhos'], ['🦌', 'Cervos'], ['🐝', 'Abelhas']];
export const GUILD_EMBLEMS = ANIMALS.map(([emblem]) => emblem);

/** Emblema e nome da próxima guilda da turma, sem repetir os que já existem enquanto houver bichos livres */
export function nextGuildIdentity(taken: string[], offset = 0) {
  const free = ANIMALS.filter(([, name]) => !taken.includes(name));
  const [emblem, name] = free[offset] ?? ANIMALS[(taken.length + offset) % ANIMALS.length];
  return { emblem, name: free[offset] ? name : `${name} ${taken.length + offset + 1}` };
}

export const GUILD_ROLES = [
  { name: 'Guia', emoji: '🧭', task: 'combina com o grupo quem faz o quê' },
  { name: 'Escriba', emoji: '📜', task: 'anota as ideias e monta a entrega' },
  { name: 'Porta-voz', emoji: '📣', task: 'apresenta o que o grupo fez' },
  { name: 'Guardião do Tempo', emoji: '⏳', task: 'cuida do prazo e de que todos falem' },
  { name: 'Explorador', emoji: '🔎', task: 'pesquisa e traz perguntas' },
] as const;

const WEEK = 7 * 24 * 60 * 60 * 1000;
const weekNumber = (now: Date) => Math.round(startOfWeek(now).getTime() / WEEK);

/** Papel da pessoa nesta semana; em n semanas, cada um dos n integrantes passa por todos os papéis em uso */
export function guildRole(memberIds: string[], userId: string, now = new Date()) {
  const index = memberIds.indexOf(userId);
  if (index === -1) return null;
  const inUse = Math.min(memberIds.length, GUILD_ROLES.length);
  return GUILD_ROLES[(index + weekNumber(now)) % inUse];
}

export const guildOf = (userId: string, guilds: Guild[]) => guilds.find(g => g.memberIds.includes(userId));

/** Alunos da turma que ainda não têm guilda */
export const withoutGuild = (students: User[], guilds: Guild[]) => students.filter(s => !guildOf(s.id, guilds));

/** Divide em grupos parecidos, de 3 a 5 (perto de 4), em ordem sorteada: nunca por nota ou nível */
export function drawGroups(ids: string[], random: () => number = Math.random): string[][] {
  if (ids.length === 0) return [];
  const shuffled = [...ids];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const groups: string[][] = Array.from({ length: Math.max(1, Math.round(ids.length / 4)) }, () => []);
  shuffled.forEach((id, i) => groups[i % groups.length].push(id));
  return groups;
}

/** Tira a pessoa da guilda em que está e, se houver destino, a põe na nova. Devolve só as guildas que mudaram */
export function moveMember(guilds: Guild[], userId: string, toGuildId: string | null): Guild[] {
  return guilds.flatMap(g => {
    const isMember = g.memberIds.includes(userId);
    if (g.id === toGuildId) return isMember ? [] : [{ ...g, memberIds: [...g.memberIds, userId] }];
    return isMember ? [{ ...g, memberIds: g.memberIds.filter(id => id !== userId) }] : [];
  });
}
