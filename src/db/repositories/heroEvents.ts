import { appendHeroEvents, type HeroEvent } from '../../engine/HeroEvents';
import { collection } from '../collection';
import { KEYS, writeJson } from '../storage';

const heroEvents = collection<HeroEvent>(KEYS.HERO_EVENTS, { tolerant: true });

/** Animações de recompensa que o aluno ainda não viu */
export const heroEventsRepository = {
  getHeroEvents: (): HeroEvent[] => heroEvents.list(),

  pushHeroEvents(events: HeroEvent[]) {
    if (!events.length) return;
    writeJson(KEYS.HERO_EVENTS, appendHeroEvents(heroEventsRepository.getHeroEvents(), events));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('hero-events-changed'));
  },

  getUnseenHeroEvents(studentId: string): HeroEvent[] {
    return heroEventsRepository.getHeroEvents().filter(e => e.studentId === studentId && !e.seen);
  },

  markHeroEventsSeen(ids: string[]) {
    const set = new Set(ids);
    writeJson(KEYS.HERO_EVENTS, heroEventsRepository.getHeroEvents().map(e => (set.has(e.id) ? { ...e, seen: true } : e)));
  },
};
