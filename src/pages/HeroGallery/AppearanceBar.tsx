import { Check } from 'lucide-react';
import { SKIN_TONES, HAIR_COLORS } from '../../engine/HeroCatalog';
import { card, chip } from './styles';
import type { HeroGalleryState } from './useHeroGallery';

/** Gênero, tom de pele e cor do cabelo */
export function AppearanceBar(props: HeroGalleryState) {
  const { gender, setGender, skinTone, setSkinTone, hairColor, setHairColor, isStudent, saved, saveAppearance } = props;
  return (
    <div style={{ ...card, display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 12, alignItems: 'center' }}>
      <div>
        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-tertiary)', marginBottom: 4 }}>GÊNERO</div>
        <button style={chip(gender === 'MALE')} onClick={() => setGender('MALE')}>Masculino</button>{' '}
        <button style={chip(gender === 'FEMALE')} onClick={() => setGender('FEMALE')}>Feminino</button>
      </div>
      <div>
        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-tertiary)', marginBottom: 4 }}>PELE</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {SKIN_TONES.map((c, i) => (
            <button key={c} aria-label={`Tom de pele ${i + 1}`} aria-pressed={skinTone === i} onClick={() => setSkinTone(i)}
              style={{ width: 26, height: 26, borderRadius: 6, background: c, cursor: 'pointer', border: skinTone === i ? '3px solid var(--primary)' : '1px solid var(--border)' }} />
          ))}
        </div>
      </div>
      <div>
        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-tertiary)', marginBottom: 4 }}>CABELO</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {HAIR_COLORS.map((c, i) => (
            <button key={c} aria-label={`Cor de cabelo ${i + 1}`} aria-pressed={hairColor === i} onClick={() => setHairColor(i)}
              style={{ width: 26, height: 26, borderRadius: 6, background: c, cursor: 'pointer', border: hairColor === i ? '3px solid var(--primary)' : '1px solid var(--border)' }} />
          ))}
        </div>
      </div>
      {isStudent && (
        <button style={{ ...chip(false), marginLeft: 'auto' }} onClick={saveAppearance}>
          {saved === 'appearance' ? <><Check size={14} style={{ verticalAlign: -2 }} /> Aparência salva</> : 'Salvar aparência'}
        </button>
      )}
    </div>
  );
}
