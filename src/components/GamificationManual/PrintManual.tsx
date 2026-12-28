import type { User } from '../../types';
import { useSystem } from '../../context/SystemContext';
import { HERO_FAMILIES, getSpecName, getSpecsOfFamily } from '../../engine/HeroCatalog';
import { PrintSheet } from '../PrintSheet';
import { QUESTIONS } from './questions';
import { EVOLUTION_NOTE, BIG_IDEA, GLOSSARY, HERO_NOTE, HERO_TIPS, LEARNING_CYCLE, PRINCIPLES, ROLE_PART, ROLLOUT, RULES_BASE, TIP_TITLE } from './pedagogy';
import { ROLE_GUIDES, resolveGuide, type GuideId } from './roleGuides';

const Items = ({ items }: { items: { title: string; text: string }[] }) => <ul>{items.map(i => <li key={i.title}><strong>{i.title}:</strong> {i.text}</li>)}</ul>;

/** Manual completo de um perfil em papel, para quem não usa o aplicativo */
export function PrintManual({ id, user, onDone }: { id: GuideId; user: User; onDone: () => void }) {
  const { config } = useSystem();
  const part = ROLE_PART[id];
  return (
    <PrintSheet onDone={onDone}>
      <h1>{config.schoolName ?? 'Escola'}: manual ({ROLE_GUIDES[id].label})</h1>
      <h2>Como o sistema ensina</h2>
      <p>{BIG_IDEA}</p>
      <ol>{LEARNING_CYCLE.map(s => <li key={s.title}><strong>{s.title}:</strong> {s.text}</li>)}</ol>
      <h2>{part.title}</h2>
      <p><strong>O que ajuda:</strong> {part.does.join(' ')}</p>
      <p><strong>O que evitar:</strong> {part.avoids.join(' ')}</p>
      <h2>Por que funciona assim</h2>
      <Items items={PRINCIPLES} />
      {(id === 'TEACHER' || id === 'MANAGEMENT') && (
        <>
          <h2>Como implantar</h2>
          {ROLLOUT.map(r => <div key={r.title}><strong>{r.title}</strong><ol>{r.steps.map(s => <li key={s}>{s}</li>)}</ol></div>)}
          <h2>As normas por trás</h2>
          <Items items={RULES_BASE} />
        </>
      )}
      <h2>As palavras do reino</h2>
      <Items items={GLOSSARY} />
      <h2>Passo a passo</h2>
      {resolveGuide(id, user, config.enabledModules).map(s => (
        <section key={s.title}>
          <h3>{s.title}</h3>
          {s.topics.map(t => (
            <div key={t.title} className="print-note">
              <strong>{t.title}</strong> (menu: {t.menuLabel})
              <ol>{t.steps.map(step => <li key={step}>{step}</li>)}</ol>
              {t.tip && <p>Dica: {t.tip}</p>}
            </div>
          ))}
        </section>
      ))}
      <h2>Os heróis</h2>
      <p>{HERO_NOTE[id]}</p>
      <p>{EVOLUTION_NOTE}</p>
      {HERO_FAMILIES.map(f => (
        <div key={f.id} className="print-note">
          <strong>{f.name}: {f.archetype}.</strong> {f.personality}
          <ul>{getSpecsOfFamily(f.id).map(s => <li key={s.id}><strong>{[...new Set([getSpecName(s, 'FEMALE'), getSpecName(s, 'MALE')])].join(' / ')}:</strong> {s.description}</li>)}</ul>
          {id !== 'MANAGEMENT' && <p>{TIP_TITLE[id]}: {HERO_TIPS[f.id][id]}</p>}
        </div>
      ))}
      <h2>Perguntas frequentes</h2>
      {QUESTIONS[id].map(q => <p key={q.q}><strong>{q.q}</strong> {q.a}</p>)}
    </PrintSheet>
  );
}
