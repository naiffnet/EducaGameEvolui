import type { PersonalityTraits, HeroFamily } from '../../engine/HeroCatalog';
import { SUBJECTS } from '../../engine/SkillMasteryEngine';
import { card } from './styles';

const TRAIT_LABELS: Record<keyof PersonalityTraits, string> = {
  curiosidade: 'Curiosidade',
  organizacao: 'Organização',
  energiaSocial: 'Energia social',
  cooperacao: 'Cooperação',
  calmaSobPressao: 'Calma sob pressão',
};

export function FamilyProfile({ family }: { family: HeroFamily }) {
  return (
    <section style={{ ...card, marginBottom: 12 }} aria-label={`Perfil da família ${family.name}`}>
      <h2 style={{ margin: '0 0 4px', color: 'var(--text-primary)' }}>{family.emoji} {family.name} — {family.archetype}</h2>
      <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>{family.personality}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))', gap: 16 }}>
        <div>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', margin: '0 0 6px' }}>TRAÇOS (0–5)</h3>
          {(Object.keys(TRAIT_LABELS) as (keyof PersonalityTraits)[]).map(k => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span style={{ width: 130 }}>{TRAIT_LABELS[k]}</span>
              <span aria-label={`${family.traits[k]} de 5`} style={{ letterSpacing: 2, color: 'var(--primary)' }}>
                {'■'.repeat(family.traits[k])}<span style={{ opacity: 0.25 }}>{'■'.repeat(5 - family.traits[k])}</span>
              </span>
            </div>
          ))}
        </div>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', margin: '0 0 6px' }}>PONTOS FORTES</h3>
          <ul style={{ margin: 0, paddingLeft: 18 }}>{family.strengths.map(s => <li key={s}>{s}</li>)}</ul>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', margin: '10px 0 6px' }}>DESAFIOS DE CRESCIMENTO</h3>
          <ul style={{ margin: 0, paddingLeft: 18 }}>{family.growth.map(s => <li key={s}>{s}</li>)}</ul>
        </div>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', margin: '0 0 6px' }}>COMO APRENDE MELHOR</h3>
          <p style={{ margin: 0 }}>{family.learningStyle}</p>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', margin: '10px 0 6px' }}>MATÉRIAS AFINS</h3>
          <p style={{ margin: 0 }}>{family.subjects.map(s => `${SUBJECTS[s].emoji} ${SUBJECTS[s].label}`).join(' · ')}</p>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', margin: '10px 0 6px' }}>PROFISSÕES QUE COMBINAM</h3>
          <p style={{ margin: 0 }}>{family.careers.join(', ')} · Interesses: {family.interests.join(', ')}</p>
        </div>
      </div>
    </section>
  );
}
