import { Check, Minus } from 'lucide-react';
import { BIG_IDEA, GLOSSARY, LEARNING_CYCLE, PRINCIPLES, ROLE_PART, ROLLOUT, RULES_BASE } from './pedagogy';
import type { GuideId } from './roleGuides';

const isStaffGuide = (id: GuideId) => id === 'TEACHER' || id === 'MANAGEMENT';

/** Como o sistema ensina: igual para todos, com o papel de quem lê */
export function HowItWorks({ id }: { id: GuideId }) {
  const part = ROLE_PART[id];
  return (
    <div className="stack gap-20 mb-28">
      <section className="card p-20" aria-labelledby="how-title">
        <h2 id="how-title" className="fs-20 text-main mt-0 mb-8">Como o sistema ensina</h2>
        <p className="fs-lg text-soft mt-0 mb-16">{BIG_IDEA}</p>
        <ol className="guide-cycle">
          {LEARNING_CYCLE.map((s, i) => (
            <li key={s.title}><span aria-hidden="true" className="guide-number">{i + 1}</span><span><strong className="block text-main">{s.title}</strong><span className="fs-md text-soft">{s.text}</span></span></li>
          ))}
        </ol>
      </section>

      <section className="card p-20" aria-labelledby="part-title">
        <h2 id="part-title" className="fs-18 text-main mt-0 mb-12">{part.title}</h2>
        <div className="guide-grid">
          <div>
            <h3 className="fs-md text-main mt-0 mb-8">O que ajuda</h3>
            <ul className="guide-marks">{part.does.map(t => <li key={t}><Check size={16} aria-hidden="true" className="text-success no-shrink" /> {t}</li>)}</ul>
          </div>
          <div>
            <h3 className="fs-md text-main mt-0 mb-8">O que evitar</h3>
            <ul className="guide-marks">{part.avoids.map(t => <li key={t}><Minus size={16} aria-hidden="true" className="text-danger no-shrink" /> {t}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="card p-20" aria-labelledby="why-title">
        <h2 id="why-title" className="fs-18 text-main mt-0 mb-12">Por que funciona assim</h2>
        <dl className="guide-grid m-0">
          {PRINCIPLES.map(p => <div key={p.title}><dt className="bold text-main">{p.title}</dt><dd className="fs-md text-soft m-0">{p.text}</dd></div>)}
        </dl>
      </section>

      {isStaffGuide(id) && (
        <>
          <section className="card p-20" aria-labelledby="rollout-title">
            <h2 id="rollout-title" className="fs-18 text-main mt-0 mb-12">Como implantar, passo a passo</h2>
            <div className="stack gap-14">
              {ROLLOUT.map(r => <div key={r.title}><h3 className="fs-md text-main mt-0 mb-4">{r.title}</h3><ol className="fs-md text-soft m-0" style={{ paddingLeft: 22, lineHeight: 1.6 }}>{r.steps.map(s => <li key={s}>{s}</li>)}</ol></div>)}
            </div>
          </section>
          <section className="card p-20" aria-labelledby="rules-title">
            <h2 id="rules-title" className="fs-18 text-main mt-0 mb-12">As normas por trás</h2>
            <dl className="guide-grid m-0">
              {RULES_BASE.map(p => <div key={p.title}><dt className="bold text-main">{p.title}</dt><dd className="fs-md text-soft m-0">{p.text}</dd></div>)}
            </dl>
          </section>
        </>
      )}

      <section className="card p-20" aria-labelledby="words-title">
        <h2 id="words-title" className="fs-18 text-main mt-0 mb-12">As palavras do reino</h2>
        <dl className="guide-grid m-0">
          {GLOSSARY.map(p => <div key={p.title}><dt className="bold text-main">{p.title}</dt><dd className="fs-md text-soft m-0">{p.text}</dd></div>)}
        </dl>
      </section>
    </div>
  );
}
