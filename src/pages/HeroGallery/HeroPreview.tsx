import { useState } from 'react';
import type { RpgCharacter } from '../../types';
import { HeroStage, type StageEffect } from '../../components/HeroStage';
import type { HeroAnim } from '../../engine/PixelHeroSprite';
import { getHeroFamily, getHeroTier, getTierLevelRange, getSpecName, getTierTitle, type HeroSpec } from '../../engine/HeroCatalog';
import { card, chip } from './styles';
import type { HeroGalleryState } from './useHeroGallery';

const PREVIEW_ANIMS: { anim: HeroAnim; effect: StageEffect; label: string; banner?: string }[] = [
  { anim: 'idle', effect: 'none', label: 'Parado' },
  { anim: 'walk', effect: 'none', label: '🚶 Indo para a missão' },
  { anim: 'skill', effect: 'skill', label: '✨ Ganhou habilidade', banner: '📘 Habilidade dominada!' },
  { anim: 'celebrate', effect: 'celebrate', label: '🏆 Missão conquistada', banner: '🏆 Missão conquistada!' },
];

interface HeroPreviewProps {
  spec: HeroSpec;
  char: RpgCharacter;
  schoolYear: HeroGalleryState['schoolYear'];
}

/** Herói atual do aluno, com as animações para testar */
export function HeroPreview({ spec: currentSpec, char, schoolYear }: HeroPreviewProps) {
  const [preview, setPreview] = useState(0);
  const [previewRun, setPreviewRun] = useState(0);
  return (
    <div style={{ ...card, display: 'flex', gap: 16, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
      <div style={{ width: 260, maxWidth: '100%' }}>
        <HeroStage
          spec={currentSpec}
          tier={getHeroTier(char.level)}
          gender={char.gender}
          appearance={char.appearance}
          anim={PREVIEW_ANIMS[preview].anim}
          effect={PREVIEW_ANIMS[preview].effect}
          label={PREVIEW_ANIMS[preview].banner}
          playKey={previewRun}
          onAnimEnd={() => setPreview(0)}
          height={220}
          heroSize={140}
        />
      </div>
      <div style={{ flex: 1, minWidth: 220 }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Seu herói</div>
        <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {getTierTitle(currentSpec, getHeroTier(char.level), char.gender, schoolYear)}
        </div>
        <div style={{ color: 'var(--text-secondary)' }}>
          {getSpecName(currentSpec, char.gender, schoolYear)} · {getHeroFamily(currentSpec.familyId).archetype} · Nível {char.level}
        </div>
        {getHeroTier(char.level) < 4 && (
          <div style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', marginTop: 4 }}>
            Próxima evolução: {getTierTitle(currentSpec, (getHeroTier(char.level) + 1) as 2 | 3 | 4, char.gender, schoolYear)} ({getTierLevelRange((getHeroTier(char.level) + 1) as 2 | 3 | 4)})
          </div>
        )}
        <div role="group" aria-label="Testar animações do herói" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          {PREVIEW_ANIMS.map((a, i) => (
            <button key={a.anim} style={chip(preview === i)} aria-pressed={preview === i}
              onClick={() => { setPreview(i); setPreviewRun(n => n + 1); }}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
