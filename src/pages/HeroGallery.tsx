import React, { useMemo, useState } from 'react';
import { Swords, Sparkles, Check, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../db/database';
import type { RpgGender } from '../types';
import { PixelHero } from '../components/PixelHero';
import { HeroStage, type StageEffect } from '../components/HeroStage';
import type { HeroAnim } from '../engine/PixelHeroSprite';
import {
  HERO_FAMILIES, HERO_SPECS, getHeroFamily, getSpecsOfFamily, getHeroTier, getTierLevelRange,
  getSpecName, getTierTitle, resolveHeroSpec, SKIN_TONES, HAIR_COLORS,
  type HeroFamilyId, type HeroSpec, type PersonalityTraits,
} from '../engine/HeroCatalog';
import { HERO_QUIZ, scoreHeroQuiz } from '../engine/HeroQuiz';
import { SUBJECTS, parseSchoolYear } from '../engine/SkillMasteryEngine';

const TRAIT_LABELS: Record<keyof PersonalityTraits, string> = {
  curiosidade: 'Curiosidade',
  organizacao: 'Organização',
  energiaSocial: 'Energia social',
  cooperacao: 'Cooperação',
  calmaSobPressao: 'Calma sob pressão',
};

const PREVIEW_ANIMS: { anim: HeroAnim; effect: StageEffect; label: string; banner?: string }[] = [
  { anim: 'idle', effect: 'none', label: 'Parado' },
  { anim: 'walk', effect: 'none', label: '🚶 Indo para a missão' },
  { anim: 'skill', effect: 'skill', label: '✨ Ganhou habilidade', banner: '📘 Habilidade dominada!' },
  { anim: 'celebrate', effect: 'celebrate', label: '🏆 Missão conquistada', banner: '🏆 Missão conquistada!' },
];

const card: React.CSSProperties = { border: '1px solid var(--border)', borderRadius: 14, background: 'var(--bg-secondary)', padding: 16 };
const chip = (active: boolean): React.CSSProperties => ({
  padding: '6px 12px', borderRadius: 999, border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem',
  background: active ? 'var(--primary)' : 'transparent', color: active ? '#fff' : 'var(--text-secondary)',
});

export const HeroGallery: React.FC = () => {
  const { currentUser, refreshUser } = useAuth();
  const char = currentUser?.rpgCharacter;
  const isStudent = currentUser?.role === 'STUDENT' && !!char;
  const schoolYear = parseSchoolYear(currentUser?.schoolClass);
  const currentSpec = resolveHeroSpec(char?.heroSpecId, char?.selectedClass);

  const [tab, setTab] = useState<'gallery' | 'quiz'>('gallery');
  const [familyId, setFamilyId] = useState<HeroFamilyId>(currentSpec?.familyId ?? 'ARCANISTA');
  const [gender, setGender] = useState<RpgGender>(char?.gender ?? 'MALE');
  const [skinTone, setSkinTone] = useState(char?.appearance?.skinTone ?? 1);
  const [hairColor, setHairColor] = useState(char?.appearance?.hairColor ?? (char?.gender === 'FEMALE' ? 2 : 1));
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [saved, setSaved] = useState<string | null>(null);
  const [preview, setPreview] = useState(0);
  const [previewRun, setPreviewRun] = useState(0);

  const appearance = { skinTone, hairColor };
  const family = getHeroFamily(familyId);
  const quizDone = Object.keys(answers).length === HERO_QUIZ.length;
  const quizResult = useMemo(() => (quizDone ? scoreHeroQuiz(answers) : []), [answers, quizDone]);

  const chooseHero = (spec: HeroSpec) => {
    if (!currentUser || !char) return;
    db.updateUser({
      ...currentUser,
      rpgCharacter: { ...char, heroSpecId: spec.id, selectedClass: spec.legacyClass, gender, appearance },
    });
    refreshUser();
    setSaved(spec.id);
  };

  const saveAppearance = () => {
    if (!currentUser || !char) return;
    db.updateUser({ ...currentUser, rpgCharacter: { ...char, gender, appearance } });
    refreshUser();
    setSaved('appearance');
  };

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

      {isStudent && currentSpec && char && (
        <div style={{ ...card, display: 'flex', gap: 16, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ width: 260, maxWidth: '100%' }}>
            <HeroStage
              spec={currentSpec}
              tier={getHeroTier(char.level)}
              gender={char.gender}
              appearance={char.appearance}
              anim={PREVIEW_ANIMS[preview].anim}
              effect={PREVIEW_ANIMS[preview].effect}
              label={PREVIEW_ANIMS[preview].banner}
              playKey={previewRun}
              onAnimEnd={() => setPreview(0)}
              height={220}
              heroSize={140}
            />
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Seu herói</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {getTierTitle(currentSpec, getHeroTier(char.level), char.gender, schoolYear)}
            </div>
            <div style={{ color: 'var(--text-secondary)' }}>
              {getSpecName(currentSpec, char.gender, schoolYear)} · {getHeroFamily(currentSpec.familyId).archetype} · Nível {char.level}
            </div>
            {getHeroTier(char.level) < 4 && (
              <div style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', marginTop: 4 }}>
                Próxima evolução: {getTierTitle(currentSpec, (getHeroTier(char.level) + 1) as 2 | 3 | 4, char.gender, schoolYear)} ({getTierLevelRange((getHeroTier(char.level) + 1) as 2 | 3 | 4)})
              </div>
            )}
            <div role="group" aria-label="Testar animações do herói" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
              {PREVIEW_ANIMS.map((a, i) => (
                <button key={a.anim} style={chip(preview === i)} aria-pressed={preview === i}
                  onClick={() => { setPreview(i); setPreviewRun(n => n + 1); }}>
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div role="tablist" style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button role="tab" aria-selected={tab === 'gallery'} style={chip(tab === 'gallery')} onClick={() => setTab('gallery')}>Famílias e classes</button>
        <button role="tab" aria-selected={tab === 'quiz'} style={chip(tab === 'quiz')} onClick={() => setTab('quiz')}>
          <Sparkles size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Descubra seu herói
        </button>
      </div>

      {tab === 'quiz' && (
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
                        <div style={{ height: 6, borderRadius: 3, background: 'var(--border)', marginTop: 6 }}>
                          <div style={{ width: `${r.percent}%`, height: '100%', borderRadius: 3, background: spec.palette.fx }} />
                        </div>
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
      )}

      {tab === 'gallery' && (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {HERO_FAMILIES.map(f => (
              <button key={f.id} style={chip(f.id === familyId)} onClick={() => setFamilyId(f.id)}>{f.emoji} {f.name}</button>
            ))}
          </div>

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

          <div style={{ display: 'grid', gap: 12 }}>
            {getSpecsOfFamily(familyId).map(spec => {
              const mine = currentSpec?.id === spec.id && !!char?.heroSpecId;
              return (
                <article key={spec.id} style={{ ...card, borderColor: mine ? 'var(--primary)' : 'var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'baseline' }}>
                    <div>
                      <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>{getSpecName(spec, gender, schoolYear)}</h3>
                      <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{spec.description}</p>
                    </div>
                    {isStudent && (
                      mine
                        ? <span style={{ fontWeight: 800, color: 'var(--primary)' }}><Check size={16} style={{ verticalAlign: -3 }} /> Seu herói</span>
                        : <button style={chip(true)} onClick={() => chooseHero(spec)}>{saved === spec.id ? 'Escolhido!' : 'Escolher este herói'}</button>
                    )}
                  </div>
                  <ol style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(150px, 100%), 1fr))', gap: 10 }}>
                    {([1, 2, 3, 4] as const).map(tier => {
                      const reached = !isStudent || !mine || getHeroTier(char!.level) >= tier;
                      return (
                        <li key={tier} style={{ textAlign: 'center', padding: 8, borderRadius: 10, background: 'rgba(0,0,0,0.18)', opacity: reached ? 1 : 0.55 }}>
                          <PixelHero spec={spec} tier={tier} gender={gender} appearance={appearance} size={112}
                            ariaLabel={`${getTierTitle(spec, tier, gender, schoolYear)}, evolução ${tier}`} />
                          <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.88rem' }}>{getTierTitle(spec, tier, gender, schoolYear)}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>Evolução {tier} · {getTierLevelRange(tier)}</div>
                        </li>
                      );
                    })}
                  </ol>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
