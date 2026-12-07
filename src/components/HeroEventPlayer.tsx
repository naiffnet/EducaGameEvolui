import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../db/database';
import { getHeroTier, getTierTitle, resolveHeroSpec, type HeroSpec } from '../engine/HeroCatalog';
import type { RpgCharacter } from '../types';
import { HERO_EVENT_META, heroEventRewardText, type HeroEvent } from '../engine/HeroEvents';
import { HeroStage } from './HeroStage';

/**
 * Toca, em sequência, as animações de recompensa ainda não vistas pelo aluno
 * (habilidade ganha ou dominada, mestre da disciplina, missão conquistada).
 */
export const HeroEventPlayer: React.FC = () => {
  const { currentUser } = useAuth();
  const [queue, setQueue] = useState<HeroEvent[]>([]);
  const studentId = currentUser?.role === 'STUDENT' ? currentUser.id : null;

  const load = useCallback(() => {
    setQueue(studentId ? db.getUnseenHeroEvents(studentId) : []);
  }, [studentId]);

  useEffect(() => {
    load();
    window.addEventListener('hero-events-changed', load);
    window.addEventListener('storage', load);
    return () => {
      window.removeEventListener('hero-events-changed', load);
      window.removeEventListener('storage', load);
    };
  }, [load]);

  const current = queue[0];

  const next = useCallback(() => {
    if (!current) return;
    db.markHeroEventsSeen([current.id]);
    setQueue(q => q.slice(1));
  }, [current]);

  const skipAll = useCallback(() => {
    db.markHeroEventsSeen(queue.map(e => e.id));
    setQueue([]);
  }, [queue]);

  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') skipAll(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, skipAll]);

  const character = currentUser?.rpgCharacter;
  const spec = character ? resolveHeroSpec(character.heroSpecId, character.selectedClass) : undefined;
  if (!current || !character || !spec) return null;

  const reward = heroEventRewardText(current);
  const detail = current.kind === 'evolved' && current.toTier
    ? `Nova forma: ${getTierTitle(spec, current.toTier, character.gender ?? 'MALE')}.`
    : current.detail;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hero-event-title"
      style={{
        position: 'fixed', inset: 0, zIndex: 1100, background: 'rgba(10, 8, 20, .72)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(3px)',
      }}
    >
      <div style={{
        width: 'min(460px, 100%)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)',
        border: `2px solid ${spec.palette.fx}`, boxShadow: '0 20px 60px rgba(0,0,0,.5)', overflow: 'hidden',
      }}>
        <EventScene key={current.id} event={current} spec={spec} character={character} />
        <div style={{ padding: '18px 22px 22px', textAlign: 'center' }}>
          <h2 id="hero-event-title" style={{ margin: '0 0 4px', color: 'var(--text-primary)', fontSize: '1.25rem' }}>
            {current.title}
          </h2>
          {detail && <p style={{ margin: '0 0 6px', color: 'var(--text-secondary)' }}>{detail}</p>}
          {reward && <p style={{ margin: '0 0 14px', fontWeight: 800, color: 'var(--success, #16a34a)' }}>{reward}</p>}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={next} autoFocus>
              {queue.length > 1 ? `Continuar (${queue.length - 1} restante${queue.length > 2 ? 's' : ''})` : 'Continuar'}
            </button>
            {queue.length > 1 && (
              <button className="btn btn-secondary" onClick={skipAll}>Pular todas</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Cena de um evento. Na evolução: brilha na forma antiga e reaparece na nova, comemorando. */
const EventScene: React.FC<{ event: HeroEvent; spec: HeroSpec; character: RpgCharacter }> = ({ event, spec, character }) => {
  const meta = HERO_EVENT_META[event.kind];
  const [phase, setPhase] = useState<'before' | 'after'>(event.kind === 'evolved' ? 'before' : 'after');
  const tierNow = event.toTier ?? getHeroTier(character.level);
  const evolving = event.kind === 'evolved' && phase === 'before';
  const anim = evolving ? 'evolve' : meta.anim === 'skill' ? 'skill' : 'celebrate';
  return (
    <HeroStage
      playKey={`${event.id}-${phase}`}
      spec={spec}
      tier={evolving ? (event.fromTier ?? tierNow) : tierNow}
      gender={character.gender}
      appearance={character.appearance}
      anim={anim}
      effect={evolving ? 'evolve' : meta.anim === 'skill' ? 'skill' : 'celebrate'}
      icon={meta.icon}
      label={evolving ? undefined : `${meta.icon} ${meta.headline}`}
      onAnimEnd={evolving ? () => setPhase('after') : undefined}
      night={event.kind === 'evolved'}
      height={280}
      heroSize={176}
    />
  );
};