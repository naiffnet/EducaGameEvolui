import type React from 'react';
import { Swords, Sparkles } from 'lucide-react';
import { HERO_FAMILIES, HERO_SPECS, getSpecsOfFamily, getTierLevelRange } from '../../engine/HeroCatalog';
import { chip } from './styles';
import { useHeroGallery } from './useHeroGallery';
import { HeroPreview } from './HeroPreview';
import { QuizPanel } from './QuizPanel';
import { AppearanceBar } from './AppearanceBar';
import { FamilyProfile } from './FamilyProfile';
import { SpecCard } from './SpecCard';

export const HeroGallery: React.FC = () => {
  const gallery = useHeroGallery();
  const { isStudent, currentSpec, char, schoolYear, tab, setTab, familyId, setFamilyId, family } = gallery;

  return (
    <div style={{ maxWidth: 1200 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <Swords size={28} color="var(--primary)" />
        <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>Salão dos Heróis</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 16, maxWidth: 820 }}>
        São 8 famílias de heróis e {HERO_SPECS.length} classes. Cada uma evolui em 4 formas conforme o nível
        ({getTierLevelRange(1)}, {getTierLevelRange(2)}, {getTierLevelRange(3)} e {getTierLevelRange(4)}).
        Cada família combina com um jeito de ser e de aprender. É uma afinidade para você se conhecer melhor, não um rótulo:
        dá para trocar de herói quando quiser.
      </p>

      {isStudent && currentSpec && char && <HeroPreview spec={currentSpec} char={char} schoolYear={schoolYear} />}

      <div role="tablist" style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button role="tab" aria-selected={tab === 'gallery'} style={chip(tab === 'gallery')} onClick={() => setTab('gallery')}>Famílias e classes</button>
        <button role="tab" aria-selected={tab === 'quiz'} style={chip(tab === 'quiz')} onClick={() => setTab('quiz')}>
          <Sparkles size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Descubra seu herói
        </button>
      </div>

      {tab === 'quiz' && <QuizPanel {...gallery} />}

      {tab === 'gallery' && (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {HERO_FAMILIES.map(f => (
              <button key={f.id} style={chip(f.id === familyId)} onClick={() => setFamilyId(f.id)}>{f.emoji} {f.name}</button>
            ))}
          </div>

          <AppearanceBar {...gallery} />
          <FamilyProfile family={family} />

          <div style={{ display: 'grid', gap: 12 }}>
            {getSpecsOfFamily(familyId).map(spec => <SpecCard key={spec.id} spec={spec} gallery={gallery} />)}
          </div>
        </>
      )}
    </div>
  );
};
