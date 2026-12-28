import { Check } from 'lucide-react';
import { FIGURE_TONES, skinToneFor, toneOf } from '../../engine/Figures';
import { SwatchRow } from '../../components/SwatchRow';
import { card, chip } from './styles';
import type { HeroGalleryState } from './useHeroGallery';

/** Gênero e tom de pele */
export function AppearanceBar(props: HeroGalleryState) {
  const { gender, setGender, skinTone, setSkinTone, isStudent, saved, saveAppearance } = props;
  return (
    <div style={{ ...card, display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 12, alignItems: 'center' }}>
      <div>
        <div className="fs-xs extrabold text-faint mb-4">GÊNERO</div>
        <button style={chip(gender === 'MALE')} onClick={() => setGender('MALE')}>Masculino</button>{' '}
        <button style={chip(gender === 'FEMALE')} onClick={() => setGender('FEMALE')}>Feminino</button>
      </div>
      <SwatchRow title="Pele" label="Tom de pele" colors={FIGURE_TONES} value={toneOf(skinTone) - 1} onChange={i => setSkinTone(skinToneFor(i))} />
      {isStudent && (
        <button style={{ ...chip(false), marginLeft: 'auto' }} onClick={saveAppearance}>
          {saved === 'appearance' ? <><Check size={14} style={{ verticalAlign: -2 }} /> Aparência salva</> : 'Salvar aparência'}
        </button>
      )}
    </div>
  );
}
