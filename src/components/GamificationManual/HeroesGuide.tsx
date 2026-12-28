import { useState } from 'react';
import { HERO_FAMILIES, HERO_SPECS, getSpecName, getSpecsOfFamily, getTierLevelRange, getTierTitle, type HeroFamilyId, type HeroSpec } from '../../engine/HeroCatalog';
import { skinToneFor } from '../../engine/Figures';
import { MASTER_ORDERS } from '../../engine/MasterCatalog';
import { SUBJECTS } from '../../engine/SkillMasteryEngine';
import { HeroFigure } from '../HeroFigure';
import { EVOLUTION_NOTE, HERO_NOTE, HERO_TIPS, TIP_TITLE } from './pedagogy';
import type { GuideId } from './roleGuides';

const MAGE = HERO_SPECS.find(s => s.id === 'MAGO_ELEMENTAL')!;

/** Tons de pele variados, para o manual mostrar gente diferente */
const toneAt = (i: number) => ({ skinTone: skinToneFor((i + 1) % 3), hairColor: 0 });

/** Nome nas duas formas, quando elas são diferentes */
const bothNames = (spec: HeroSpec) => [...new Set([getSpecName(spec, 'FEMALE'), getSpecName(spec, 'MALE')])].join(' / ');

/** Cada herói e cada Mestre, explicados para quem lê */
export function HeroesGuide({ id }: { id: GuideId }) {
  const [familyId, setFamilyId] = useState<HeroFamilyId>(HERO_FAMILIES[0].id);
  const family = HERO_FAMILIES.find(f => f.id === familyId)!;
  return (
    <div className="stack gap-20 mb-28">
      <section className="card p-20" aria-labelledby="heroes-title">
        <h2 id="heroes-title" className="fs-20 text-main mt-0 mb-8">Os heróis</h2>
        <p className="fs-lg text-soft mt-0 mb-8">São {HERO_FAMILIES.length} famílias e {HERO_SPECS.length} heróis. Todos aprendem as mesmas matérias e nenhum é melhor que o outro. Cada um evolui quatro vezes, com um título novo e um brilho mais forte: {([1, 2, 3, 4] as const).map(t => getTierLevelRange(t).toLowerCase()).join(', ')}.</p>
        <p className="p-12 bg-soft fs-md text-main mt-0 mb-16" style={{ borderRadius: 'var(--radius-sm)' }}>{HERO_NOTE[id]}</p>

        <div role="group" aria-label="Família de heróis" className="flex wrap gap-8 mb-16">
          {HERO_FAMILIES.map(f => <button key={f.id} type="button" aria-pressed={f.id === familyId} className={`btn btn-sm ${f.id === familyId ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFamilyId(f.id)}>{f.emoji} {f.name}</button>)}
        </div>

        <h3 className="fs-18 text-main mt-0 mb-4">{family.name}: {family.archetype}</h3>
        <p className="fs-lg text-soft mt-0 mb-14">{family.personality}</p>
        <dl className="guide-grid mt-0 mb-16">
          <div><dt className="bold text-main">Pontos fortes</dt><dd className="fs-md text-soft m-0">{family.strengths.join(', ')}</dd></div>
          <div><dt className="bold text-main">O que pode praticar</dt><dd className="fs-md text-soft m-0">{family.growth.join(', ')}</dd></div>
          <div><dt className="bold text-main">Matérias que lembram esta família</dt><dd className="fs-md text-soft m-0">{family.subjects.map(s => SUBJECTS[s].label).join(', ')}</dd></div>
          <div><dt className="bold text-main">Profissões parecidas</dt><dd className="fs-md text-soft m-0">{family.careers.join(', ')}</dd></div>
          {id !== 'MANAGEMENT' && <div><dt className="bold text-brand">{TIP_TITLE[id]}</dt><dd className="fs-md text-main m-0">{HERO_TIPS[familyId][id]}</dd></div>}
        </dl>
        <ul className="master-grid p-0 m-0" style={{ listStyle: 'none' }}>
          {getSpecsOfFamily(familyId).map((spec, i) => (
            <li key={spec.id} className="row gap-12">
              <HeroFigure spec={spec} gender={i % 2 ? 'MALE' : 'FEMALE'} appearance={toneAt(i)} size={96} ariaLabel={bothNames(spec)} className="no-shrink" />
              <span className="min-w-0"><strong className="block fs-lg text-main">{bothNames(spec)}</strong><span className="fs-md text-soft">{spec.description}</span></span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-20" aria-labelledby="evolution-guide-title">
        <h2 id="evolution-guide-title" className="fs-20 text-main mt-0 mb-8">O herói evolui com o nível</h2>
        <p className="fs-lg text-soft mt-0 mb-16">{EVOLUTION_NOTE}</p>
        <ul className="grid gap-12 p-0 m-0" style={{ listStyle: 'none', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
          {([1, 2, 3, 4] as const).map(tier => (
            <li key={tier} className="text-center">
              <HeroFigure spec={MAGE} tier={tier} gender="FEMALE" appearance={toneAt(0)} size={110} ariaLabel={`Maga Elemental, evolução ${tier}`} />
              <strong className="block fs-md text-main">{getTierTitle(MAGE, tier, 'FEMALE')}</strong>
              <span className="fs-sm text-soft">{getTierLevelRange(tier)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-20" aria-labelledby="orders-guide-title">
        <h2 id="orders-guide-title" className="fs-20 text-main mt-0 mb-8">Os Mestres do Reino</h2>
        <p className="fs-lg text-soft mt-0 mb-16">São as figuras dos professores, uma para cada área. Não têm nível nem XP: um Mestre não é melhor que outro.</p>
        <ul className="master-grid p-0 m-0" style={{ listStyle: 'none' }}>
          {MASTER_ORDERS.map((o, i) => (
            <li key={o.id} className="row gap-12">
              <HeroFigure spec={o} gender={i % 2 ? 'MALE' : 'FEMALE'} appearance={toneAt(i)} size={96} className="no-shrink" />
              <span className="min-w-0">
                <strong className="block fs-lg text-main">{[...new Set([o.name.FEMALE, o.name.MALE])].join(' / ')}</strong>
                <span className="block fs-sm text-soft">{o.place} · {o.area}</span>
                <span className="block fs-md text-soft">{o.motto}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
