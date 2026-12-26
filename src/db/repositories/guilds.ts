import type { Guild } from '../../types';
import { guildOf } from '../../engine/Guilds';
import { collection } from '../collection';
import { KEYS } from '../storage';

const guilds = collection<Guild>(KEYS.GUILDS);

/** Guildas das turmas */
export const guildsRepository = {
  getGuilds: (): Guild[] => guilds.list(),
  getGuildOf: (userId: string): Guild | undefined => guildOf(userId, guilds.list()),
  saveGuilds: (changed: Guild[]) => {
    const byId = new Map(guilds.list().map(g => [g.id, g]));
    for (const g of changed) byId.set(g.id, g);
    guilds.save([...byId.values()]);
  },
  deleteGuild: (id: string) => guilds.remove(id),
};
