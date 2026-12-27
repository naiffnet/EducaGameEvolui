import { Check } from 'lucide-react';
import { ART_AGES } from '../../engine/ArtAge';
import { SKIN_TONES, HAIR_COLORS } from '../../engine/HeroCatalog';
import { SwatchRow } from '../../components/SwatchRow';
import { card, chip } from './styles';
import type { HeroGalleryState } from './useHeroGallery';

/** Gênero, tom de pele e cor do cabelo */
export function AppearanceBar(props: HeroGalleryState) {
  const { gender, setGender, skinTone, setSkinTone, hairColor, setHairColor, isStudent, saved, saveAppearance, schoolYear, artAge, setArtAge } = props;
  return (
    <div style={{ ...card, display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 12, alignItems: 'center' }}>
      <div>
        <div className="fs-xs extrabold text-faint mb-4">GÊNERO</div>
        <button style={chip(gender === 'MALE')} onClick={() => setGender('MALE')}>Masculino</button>{' '}
        <button style={chip(gender === 'FEMALE')} onClick={() => setGender('FEMALE')}>Feminino</button>
      </div>
      <SwatchRow title="Pele" label="Tom de pele" colors={SKIN_TONES} value={skinTone} onChange={setSkinTone} />
      <SwatchRow title="Cabelo" label="Cor de cabelo" colors={HAIR_COLORS} value={hairColor} onChange={setHairColor} />
      {!schoolYear && (
        <div role="group" aria-label="Desenho de cada turma">
          <div className="fs-xs extrabold text-faint mb-4">VER COMO NAS TURMAS</div>
          <div className="flex gap-6 wrap">
            {ART_AGES.map(a => <button key={a.id} style={chip(artAge === a.id)} aria-pressed={artAge === a.id} onClick={() => setArtAge(a.id)}>{a.label}</button>)}
          </div>
        </div>
      )}
      {isStudent && (
        <button style={{ ...chip(false), marginLeft: 'auto' }} onClick={saveAppearance}>
          {saved === 'appearance' ? <><Check size={14} style={{ verticalAlign: -2 }} /> Aparência salva</> : 'Salvar aparência'}
        </button>
      )}
    </div>
  );
}
