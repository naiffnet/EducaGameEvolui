import { Shield } from 'lucide-react';
import type { User } from '../../../types';
import { db } from '../../../db/database';
import { guildRole } from '../../../engine/Guilds';
import { SymbolImage } from '../../../components/HeroFigure';

/** A guilda do aluno: quem são os colegas e o papel de cada um nesta semana */
export function GuildCard({ user, users }: { user: User; users: User[] }) {
  const guild = db.getGuildOf(user.id);
  if (!guild) return null;
  const mine = guildRole(guild.memberIds, user.id);
  const members = guild.memberIds.flatMap(id => users.find(u => u.id === id) ?? []);
  return (
    <section className="evolution-card p-20" aria-labelledby="guild-title">
      <h2 id="guild-title" className="row gap-8 fs-18 text-main mt-0 mb-6"><Shield size={20} className="text-brand" /> Guilda {guild.name} <SymbolImage kind="guild" symbol={guild.emblem} size={56} /></h2>
      {mine && <p className="fs-lg text-main mt-0 mb-12">Nesta semana você é <strong>{mine.emoji} {mine.name}</strong>: {mine.task}.</p>}
      <ul className="stack gap-8 p-0 m-0" style={{ listStyle: 'none' }}>
        {members.map(m => {
          const role = guildRole(guild.memberIds, m.id);
          return (
            <li key={m.id} className="flex justify-between gap-8 p-12 bg-soft fs-lg" style={{ borderRadius: 'var(--radius-sm)' }}>
              <strong className="text-main">{m.name}{m.id === user.id && ' (você)'}</strong>
              <span className="text-soft text-right">{role?.emoji} {role?.name}</span>
            </li>
          );
        })}
      </ul>
      <p className="fs-md text-soft mt-12 mb-0">Os papéis mudam toda segunda-feira. Nas missões de guilda, uma entrega vale para o grupo todo.</p>
    </section>
  );
}
