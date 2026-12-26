import { Check } from 'lucide-react';
import { PixelHero } from '../../components/PixelHero';
import { getHeroTier, getTierLevelRange, getSpecName, getTierTitle, type HeroSpec } from '../../engine/HeroCatalog';
import { card, chip } from './styles';
import type { HeroGalleryState } from './useHeroGallery';

/** Uma classe da família e as suas 4 evoluções */
export function SpecCard({ spec, gallery }: { spec: HeroSpec; gallery: HeroGalleryState }) {
  const { currentSpec, char, isStudent, gender, schoolYear, appearance, saved, chooseHero } = gallery;
  const mine = currentSpec?.id === spec.id && !!char?.heroSpecId;
  return (
    <article style={{ ...card, borderColor: mine ? 'var(--primary)' : 'var(--border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <div>
          <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>{getSpecName(spec, gender, schoolYear)}</h3>
          <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{spec.description}</p>
        </div>
        {isStudent && (
          mine
            ? <span style={{ fontWeight: 800, color: 'var(--primary)' }}><Check size={16} style={{ verticalAlign: -3 }} /> Seu herói</span>
            : <button style={chip(true)} onClick={() => chooseHero(spec)}>{saved === spec.id ? 'Escolhido!' : 'Escolher este herói'}</button>
        )}
      </div>
      <ol style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(150px, 100%), 1fr))', gap: 10 }}>
        {([1, 2, 3, 4] as const).map(tier => {
          const reached = !isStudent || !mine || getHeroTier(char!.level) >= tier;
          return (
            <li key={tier} style={{ textAlign: 'center', padding: 8, borderRadius: 10, background: 'rgba(0,0,0,0.18)', opacity: reached ? 1 : 0.55 }}>
              <PixelHero spec={spec} tier={tier} gender={gender} appearance={appearance} size={112}
                ariaLabel={`${getTierTitle(spec, tier, gender, schoolYear)}, evolução ${tier}`} />
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.88rem' }}>{getTierTitle(spec, tier, gender, schoolYear)}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>Evolução {tier} · {getTierLevelRange(tier)}</div>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
