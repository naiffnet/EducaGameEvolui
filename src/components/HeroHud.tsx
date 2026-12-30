import { Coins } from 'lucide-react';
import type { RpgCharacter, User } from '../types';
import { db } from '../db/database';
import { getXpProgress } from '../engine/EvolutionEngine';
import { MAX_LEVEL } from '../engine/HeroJourney';
import { getHeroTier, getSpecName, getTierTitle, resolveHeroSpec } from '../engine/HeroCatalog';
import { parseSchoolYear } from '../engine/SkillMasteryEngine';
import { SymbolImage } from './HeroFigure';
import { HeroStage } from './HeroStage';
import { RhythmIndicator } from './RhythmIndicator';
import { ProgressBar } from './ui/ProgressBar';

interface HeroHudProps {
  user: User;
  hero: RpgCharacter;
  /** Versão do início: cumprimenta o aluno e ocupa menos altura, para a quest aparecer sem rolar */
  compact?: boolean;
}

/** O herói no cenário, com nível, XP, meta da semana e moedas */
export function HeroHud({ user, hero, compact }: HeroHudProps) {
  const spec = resolveHeroSpec(hero.heroSpecId, hero.selectedClass);
  const tier = getHeroTier(hero.level);
  const schoolYear = parseSchoolYear(user.schoolClass);
  const { needed, percent } = getXpProgress(hero);
  const firstName = user.name.split(' ')[0];
  const inventory = db.getUserInventory(user.id);

  return (
    <section className="evolution-card p-0 clip" aria-label="Seu herói">
      {spec && <HeroStage spec={spec} tier={tier} gender={hero.gender} appearance={hero.appearance} anim="idle" height={compact ? 140 : 210} />}
      <div className="p-16">
        <div className="flex justify-between items-start gap-12 mb-10">
          <div className="min-w-0">
            <strong className="block fs-20 text-main">{compact ? `Olá, ${firstName}!` : user.name}{inventory.equippedAvatar && <> <SymbolImage kind="shop" symbol={inventory.equippedAvatar} size={32} /></>}</strong>
            {inventory.equippedTitle && <span className="block fs-md bold text-brand">{inventory.equippedTitle}</span>}
            {spec && <span className="fs-md text-soft">{!compact && `${getSpecName(spec, hero.gender, schoolYear)} · `}{getTierTitle(spec, tier, hero.gender, schoolYear)}</span>}
          </div>
          <span className="hero-level">Nível {hero.level}</span>
        </div>
        <ProgressBar percent={percent} height={12} label="Experiência para o próximo nível" color="linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)" />
        <div className="fs-sm text-soft mt-4 mb-12">{hero.level < MAX_LEVEL ? `${hero.xp} de ${needed} XP para o próximo nível` : 'Nível máximo alcançado!'}</div>
        <div className="row wrap gap-10">
          <RhythmIndicator hero={hero} />
          <span className="row gap-4 fs-md bold text-main"><Coins size={16} className="text-accent" /> {inventory.coins} moedas</span>
        </div>
      </div>
    </section>
  );
}
