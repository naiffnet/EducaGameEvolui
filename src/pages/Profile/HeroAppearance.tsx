import type { RpgCharacter } from '../../types';
import { Palette } from 'lucide-react';

const STYLES = [
  { id: 'EPIC_ADULT', label: '⚔️ Estilo RPG Épico Adulto (Atleta)' },
  { id: 'JUNIOR', label: '🎒 Estilo Jovem Aprendiz' },
] as const;

const GENDERS = [
  { id: 'MALE', label: '♂ Masculino' },
  { id: 'FEMALE', label: '♀ Feminino' },
] as const;

/** Estilo de arte e gênero do avatar */
export function HeroAppearance({ hero, onSaveHero }: { hero: RpgCharacter; onSaveHero: (hero: RpgCharacter) => void }) {
  return (
    <div className="card mb-24">
      <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Palette size={20} className="text-brand" /> Personalização Visual do Avatar
      </h3>

      <div className="mb-24">
        <h4 className="fs-lg extrabold mb-12 text-soft">
          Estilo de Arte do Avatar (Arte Épica Adulta vs. Aprendiz)
        </h4>
        <div className="flex gap-10 wrap">
          {STYLES.map(({ id, label }) => (
            <button
              key={id}
              className={`btn ${(hero.avatarStyle || 'EPIC_ADULT') === id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '9px 18px', fontSize: '0.85rem', fontWeight: 700 }}
              onClick={() => onSaveHero({ ...hero, avatarStyle: id })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="fs-lg extrabold mb-12 text-soft">Gênero do Personagem</h4>
        <div className="flex gap-10">
          {GENDERS.map(({ id, label }) => (
            <button
              key={id}
              className={`btn ${(hero.gender || 'MALE') === id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 20px', fontSize: '0.85rem', fontWeight: 700 }}
              onClick={() => onSaveHero({ ...hero, gender: id })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
