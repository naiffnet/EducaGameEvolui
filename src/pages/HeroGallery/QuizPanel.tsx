import { useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import { PixelHero } from '../../components/PixelHero';
import { getHeroFamily, getSpecsOfFamily } from '../../engine/HeroCatalog';
import { HERO_QUIZ, scoreHeroQuiz } from '../../engine/HeroQuiz';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { card, chip } from './styles';
import type { HeroGalleryState } from './useHeroGallery';

/** "Descubra seu herói": perguntas e as três maiores afinidades */
export function QuizPanel({ answers, setAnswers, gender, appearance, setFamilyId, setTab }: HeroGalleryState) {
  const quizDone = Object.keys(answers).length === HERO_QUIZ.length;
  const quizResult = useMemo(() => (quizDone ? scoreHeroQuiz(answers) : []), [answers, quizDone]);
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {HERO_QUIZ.map((q, qi) => (
        <fieldset key={q.id} style={{ ...card, margin: 0 }}>
          <legend style={{ fontWeight: 800, color: 'var(--text-primary)', padding: '0 6px' }}>{qi + 1}. {q.text}</legend>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 8 }}>
            {q.options.map((opt, oi) => {
              const active = answers[q.id] === oi;
              return (
                <button
                  key={oi}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: oi }))}
                  style={{
                    textAlign: 'left', padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
                    border: `2px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                    background: active ? 'rgba(99,102,241,0.12)' : 'transparent', color: 'var(--text-primary)',
                  }}
                >{opt.text}</button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div style={{ color: 'var(--text-tertiary)' }}>{Object.keys(answers).length}/{HERO_QUIZ.length} respondidas</div>

      {quizDone && (
        <div style={{ ...card, borderColor: 'var(--primary)' }}>
          <h2 style={{ marginTop: 0, color: 'var(--text-primary)' }}>Suas afinidades</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: 12 }}>
            {quizResult.slice(0, 3).map((r, i) => {
              const fam = getHeroFamily(r.familyId);
              const spec = getSpecsOfFamily(fam.id)[0];
              return (
                <div key={r.familyId} style={{ ...card, display: 'flex', gap: 12, alignItems: 'center' }}>
                  <PixelHero spec={spec} tier={i === 0 ? 3 : 2} gender={gender} appearance={appearance} size={72} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{i + 1}º {fam.emoji} {fam.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{fam.archetype}</div>
                    <ProgressBar percent={r.percent} color={spec.palette.fx} track="var(--border)" style={{ marginTop: 6 }} />
                  </div>
                  <button style={chip(false)} onClick={() => { setFamilyId(fam.id); setTab('gallery'); }}>Ver</button>
                </div>
              );
            })}
          </div>
          <button style={{ ...chip(false), marginTop: 12 }} onClick={() => setAnswers({})}>
            <RotateCcw size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Refazer
          </button>
        </div>
      )}
    </div>
  );
}
