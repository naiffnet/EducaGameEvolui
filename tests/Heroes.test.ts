import { describe, it, expect } from 'vitest';
import {
  HERO_FAMILIES, HERO_SPECS, getHeroTier, resolveHeroSpec, getSpecName, getTierTitle, getSpecsOfFamily,
} from '../src/engine/HeroCatalog';
import { buildHeroGrid, buildHeroSprite, SPRITE_W, SPRITE_H, ANIMATIONS, poseFor, type HeroAnim } from '../src/engine/PixelHeroSprite';
import { HERO_QUIZ, scoreHeroQuiz } from '../src/engine/HeroQuiz';
import { heroEventsFromSkillReward, heroEventForMission, heroEventForLevelUp, appendHeroEvents, HERO_EVENT_META } from '../src/engine/HeroEvents';
import type { SkillRewardResult } from '../src/engine/SkillMasteryEngine';
import { RPG_CLASS_NAMES, type RpgClass } from '../src/types';
import { isTabEnabled, MODULE_PRESETS, PLATFORM_MODULES, ALL_MODULE_IDS } from '../src/config/modules';

describe('catálogo de heróis', () => {
  it('ids únicos e cada família tem ao menos 3 classes e uma classe padrão válida', () => {
    expect(new Set(HERO_SPECS.map(s => s.id)).size).toBe(HERO_SPECS.length);
    for (const f of HERO_FAMILIES) {
      expect(getSpecsOfFamily(f.id).length, f.id).toBeGreaterThanOrEqual(3);
      expect(getSpecsOfFamily(f.id).some(s => s.id === f.defaultSpecId), f.id).toBe(true);
    }
  });

  it('ids antigos (nomes violentos trocados) continuam funcionando', () => {
    expect(resolveHeroSpec('ASSASSINO', null)?.id).toBe('DETETIVE');
    expect(resolveHeroSpec('NECROMANTE', null)?.id).toBe('MAGO_ESTRELAS');
    expect(resolveHeroSpec('BARBARO', null)?.id).toBe('AVENTUREIRO');
    expect(resolveHeroSpec('PALADINO_LUZ', null)?.id).toBe('GUARDIAO_LUZ');
  });

  it('nenhum nome, título ou descrição remete a violência', () => {
    const banned = /assassin|necroman|b[aá]rbar|berserk|pirat|ninja|guerreir|gladiad|templ[aá]ri|\blich\b|ca[cç]ador|l[aâ]mina|f[uú]ria|sombra|espada|machado|adaga|matar|morte|sangue|batalha|arena|lan[cç]a/i;
    const texts = [
      ...HERO_FAMILIES.flatMap(f => [f.name, f.archetype, f.personality, ...f.strengths, ...f.growth, f.learningStyle]),
      ...HERO_SPECS.flatMap(s => [s.name.MALE, s.name.FEMALE, s.description, ...s.tiers.flatMap(t => [t.MALE, t.FEMALE]),
        ...(s.kidTiers ?? []).flatMap(t => [t.MALE, t.FEMALE])]),
      ...HERO_QUIZ.flatMap(q => [q.text, ...q.options.map(o => o.text)]),
      ...Object.values(RPG_CLASS_NAMES),
    ];
    expect(texts.filter(t => banned.test(t))).toEqual([]);
  });

  it('toda classe legada resolve para uma especialização com a mesma classe', () => {
    for (const cls of Object.keys(RPG_CLASS_NAMES) as RpgClass[]) {
      const spec = resolveHeroSpec(undefined, cls);
      expect(spec, cls).toBeDefined();
      expect(spec!.legacyClass).toBe(cls);
    }
  });

  it('evolução nos patamares da jornada: 1–4, 5–10, 11–16, 17–20', () => {
    expect([1, 4, 5, 10, 11, 16, 17, 20].map(getHeroTier)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it('nomes alternativos para os anos iniciais', () => {
    const alq = resolveHeroSpec('ALQUIMISTA', null)!;
    expect(getSpecName(alq, 'MALE', 'EF3')).toBe('Cientista Mirim');
    expect(getSpecName(alq, 'MALE', 'EF9')).toBe('Alquimista');
    expect(getTierTitle(alq, 4, 'FEMALE', 'EF2')).toBe('Gênia do Laboratório');
  });
});

describe('sprite em pixel art HD', () => {
  it('gera 64×76 para todas as classes, evoluções e gêneros', () => {
    for (const spec of HERO_SPECS) {
      for (const tier of [1, 2, 3, 4] as const) {
        for (const gender of ['MALE', 'FEMALE'] as const) {
          const grid = buildHeroGrid({ spec, tier, gender });
          expect(grid.length).toBe(SPRITE_H);
          expect(grid[0].length).toBe(SPRITE_W);
          const filled = grid.flat().filter(Boolean).length;
          expect(filled, `${spec.id} T${tier}`).toBeGreaterThan(900);
        }
      }
    }
  });

  it('a cabeça não sai pela borda de cima em nenhuma pose (chapéu alto + pulo)', () => {
    // Só as poses distintas (vários quadros repetem a mesma pose)
    const poses = new Map<string, ReturnType<typeof poseFor>>();
    for (const anim of Object.keys(ANIMATIONS) as HeroAnim[]) {
      for (let f = 0; f < ANIMATIONS[anim].frames; f++) { const p = poseFor(anim, f); poses.set(JSON.stringify(p), p); }
    }
    for (const spec of HERO_SPECS) {
      for (const [key, pose] of poses) {
        const grid = buildHeroGrid({ spec, tier: 4, pose });
        // A linha 0 só pode ter partículas/brilho, nunca o contorno do corpo
        expect(grid[0].filter(c => c === '#1a1423').length, `${spec.id} ${key}`).toBe(0);
      }
    }
  }, 30000);

  it('as animações mudam o desenho entre quadros', () => {
    const spec = HERO_SPECS[0];
    for (const anim of ['walk', 'celebrate', 'skill'] as const) {
      const keys = new Set(Array.from({ length: ANIMATIONS[anim].frames }, (_, f) =>
        JSON.stringify(buildHeroGrid({ spec, tier: 2, pose: poseFor(anim, f) }))));
      expect(keys.size, anim).toBeGreaterThan(2);
    }
  });

  it('cada evolução muda o desenho', () => {
    for (const spec of HERO_SPECS) {
      const keys = ([1, 2, 3, 4] as const).map(tier => JSON.stringify(buildHeroGrid({ spec, tier })));
      expect(new Set(keys).size, spec.id).toBe(4);
    }
  });

  it('classes diferentes têm sprites diferentes', () => {
    const keys = HERO_SPECS.map(spec => JSON.stringify(buildHeroGrid({ spec, tier: 3 })));
    expect(new Set(keys).size).toBe(HERO_SPECS.length);
  });

  it('retângulos agrupados cobrem exatamente os pixels preenchidos', () => {
    const spec = HERO_SPECS[0];
    const grid = buildHeroGrid({ spec, tier: 4, gender: 'FEMALE', skinTone: 3, hairColor: 4 });
    const rects = buildHeroSprite({ spec, tier: 4, gender: 'FEMALE', skinTone: 3, hairColor: 4 });
    expect(rects.reduce((n, r) => n + r.w, 0)).toBe(grid.flat().filter(Boolean).length);
  });
});

describe('eventos do herói (animações de recompensa)', () => {
  const reward = (o: Partial<SkillRewardResult>) => ({
    character: {} as SkillRewardResult['character'], xpGained: 50, newMilestones: [], leveledUp: false,
    masteredNow: false, subjectCompletedNow: false, personalBest: false, ...o,
  }) as SkillRewardResult;

  it('domínio gera uma animação de habilidade; superação só quando não dominou', () => {
    expect(heroEventsFromSkillReward('a', 'Frações', reward({ masteredNow: true, personalBest: true })).map(e => e.kind)).toEqual(['skill_mastered']);
    expect(heroEventsFromSkillReward('a', 'Frações', reward({ personalBest: true })).map(e => e.kind)).toEqual(['skill_gained']);
    expect(heroEventsFromSkillReward('a', 'Frações', reward({}))).toEqual([]);
    expect(heroEventsFromSkillReward('a', 'Frações', reward({ masteredNow: true, subjectCompletedNow: true })).map(e => e.kind))
      .toEqual(['skill_mastered', 'subject_mastered']);
  });

  it('a fila guarda no máximo o limite por aluno e descarta primeiro os já vistos', () => {
    const mk = (i: number, seen: boolean, studentId = 'a') => ({ ...heroEventForMission(studentId, `M${i}`, 10), id: `e${studentId}${i}`, seen });
    const existing = [...Array.from({ length: 5 }, (_, i) => mk(i, true)), mk(99, false, 'b')];
    const added = Array.from({ length: 4 }, (_, i) => mk(10 + i, false));
    const out = appendHeroEvents(existing, added, 6);
    const ofA = out.filter(e => e.studentId === 'a');
    expect(ofA).toHaveLength(6);
    expect(ofA.filter(e => !e.seen)).toHaveLength(4);
    expect(out.some(e => e.studentId === 'b')).toBe(true);
  });

  it('subida de nível vira evolução só quando muda a forma do herói', () => {
    expect(heroEventForLevelUp('a', 3, 4)?.kind).toBe('level_up');
    expect(heroEventForLevelUp('a', 10, 11)).toMatchObject({ kind: 'evolved', fromTier: 2, toTier: 3, level: 11 });
    expect(heroEventForLevelUp('a', 4, 4)).toBeNull();
  });

  it('cada tipo de evento tem uma animação do herói', () => {
    for (const meta of Object.values(HERO_EVENT_META)) expect(Object.keys(ANIMATIONS)).toContain(meta.anim);
  });
});

describe('quiz de afinidade', () => {
  it('cada pergunta tem 4 opções e todas as famílias aparecem em alguma resposta', () => {
    const seen = new Set<string>();
    for (const q of HERO_QUIZ) {
      expect(q.options).toHaveLength(4);
      q.options.forEach(o => Object.keys(o.weights).forEach(k => seen.add(k)));
    }
    expect(seen.size).toBe(HERO_FAMILIES.length);
  });

  it('respostas de curandeiro levam ao Curandeiro em 1º lugar', () => {
    const answers: Record<string, number> = {};
    for (const q of HERO_QUIZ) {
      const idx = q.options.findIndex(o => (o.weights.CURANDEIRO ?? 0) >= 2);
      answers[q.id] = idx >= 0 ? idx : 0;
    }
    const result = scoreHeroQuiz(answers);
    expect(result[0].familyId).toBe('CURANDEIRO');
    expect(result[0].percent).toBe(100);
  });
});

describe('módulos do cliente', () => {
  it('sem configuração tudo fica ligado; telas essenciais nunca são bloqueadas', () => {
    expect(isTabEnabled(undefined, 'financial')).toBe(true);
    expect(isTabEnabled([], 'financial')).toBe(false);
    expect(isTabEnabled([], 'profile')).toBe(true);
    expect(isTabEnabled([], 'home')).toBe(true);
  });

  it('cada aba pertence a no máximo um módulo e os pacotes só usam módulos existentes', () => {
    const tabs = PLATFORM_MODULES.flatMap(m => m.tabs);
    expect(new Set(tabs).size).toBe(tabs.length);
    for (const p of MODULE_PRESETS) for (const m of p.modules) expect(ALL_MODULE_IDS).toContain(m);
  });

  it('pacote cursinho desliga o portal da família', () => {
    const cursinho = MODULE_PRESETS.find(p => p.id === 'cursinho')!;
    expect(isTabEnabled(cursinho.modules, 'family-portal')).toBe(false);
    expect(isTabEnabled(cursinho.modules, 'mission-board')).toBe(true);
  });
});
