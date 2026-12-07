import { describe, it, expect } from 'vitest';
import { BNCC_HABILIDADES } from '../src/data/bnccHabilidades';
import { addBnccSkills, bnccFor, loadBnccLibrary, skillFromBncc, suggestCompetencies, titleFromBncc } from '../src/engine/BnccLibrary';
import { parseBnccCode, validateBnccCode } from '../src/engine/Bncc';
import { INITIAL_SUBJECT_SKILLS } from '../src/db/subjectSkillsSeed';

const codes = Object.keys(BNCC_HABILIDADES);

describe('biblioteca completa da BNCC', () => {
  it('tem as 1.304 habilidades do Fundamental e as 183 do Médio, todas com código válido', () => {
    expect(codes.filter(c => c.startsWith('EF'))).toHaveLength(1304);
    expect(codes.filter(c => c.startsWith('EM'))).toHaveLength(183);
    expect(codes.filter(c => !parseBnccCode(c))).toEqual([]);
  });

  it('cada texto é uma frase completa, sem sobra de cabeçalho do PDF', () => {
    for (const [code, text] of Object.entries(BNCC_HABILIDADES)) {
      expect(text.length, code).toBeGreaterThan(25);
      expect(text, code).toMatch(/\.$/);
      expect(text, code).not.toMatch(/ENSINO FUNDAMENTAL|UNIDADES TEMÁTICAS|OBJETOS DE CONHECIMENTO|\t/);
    }
    expect(BNCC_HABILIDADES.EF01LP01).toBe('Reconhecer que textos são lidos e escritos da esquerda para a direita e de cima para baixo da página.');
  });

  it('os códigos do catálogo inicial existem na BNCC', () => {
    const missing = INITIAL_SUBJECT_SKILLS.filter(s => s.bnccCode && !(s.bnccCode in BNCC_HABILIDADES)).map(s => s.bnccCode);
    expect(missing).toEqual([]);
  });

  it('a descrição do catálogo inicial é o texto oficial (inteiro ou abreviado no fim)', () => {
    const norm = (s: string) => s.toLowerCase().replace(/[^a-zà-ú0-9]+/g, ' ').trim();
    const diverging = INITIAL_SUBJECT_SKILLS.filter(s => {
      const official = norm(BNCC_HABILIDADES[s.bnccCode!]);
      const mine = norm(s.description);
      return !(official.startsWith(mine.slice(0, 60)) && official.includes(mine.slice(-30)));
    }).map(s => s.bnccCode);
    expect(diverging).toEqual([]);
  });

  it('carrega sob demanda o mesmo conteúdo', async () => {
    expect(await loadBnccLibrary()).toBe(BNCC_HABILIDADES);
  });
});

describe('habilidades por disciplina e ano', () => {
  it('inclui os códigos de bloco em todos os anos do bloco', () => {
    const lp1 = bnccFor(BNCC_HABILIDADES, 'PORTUGUES', 'EF1').map(e => e.code);
    expect(lp1).toHaveLength(64);
    expect(lp1).toContain('EF15LP01');
    expect(lp1).toContain('EF12LP01');
    expect(lp1).not.toContain('EF35LP01');
    // As do próprio ano vêm primeiro
    expect(lp1[0]).toBe('EF01LP01');
    expect(bnccFor(BNCC_HABILIDADES, 'PORTUGUES', 'EF6')).toHaveLength(106);
    expect(bnccFor(BNCC_HABILIDADES, 'INGLES', 'EF6')).toHaveLength(26);
    expect(bnccFor(BNCC_HABILIDADES, 'INGLES', 'EF5')).toHaveLength(0);
  });

  it('no Ensino Médio entram as habilidades da área', () => {
    expect(bnccFor(BNCC_HABILIDADES, 'MATEMATICA', 'EM1')).toHaveLength(43);
    expect(bnccFor(BNCC_HABILIDADES, 'FISICA', 'EM2')).toHaveLength(26);
    // Português: as de Linguagens (LGG) e as de Língua Portuguesa (LP)
    expect(bnccFor(BNCC_HABILIDADES, 'PORTUGUES', 'EM3')).toHaveLength(28 + 54);
    expect(bnccFor(BNCC_HABILIDADES, 'FILOSOFIA', 'EM1')).toHaveLength(32);
  });

  it('a habilidade importada passa na validação do catálogo', () => {
    for (const e of bnccFor(BNCC_HABILIDADES, 'ARTE', 'EF7')) {
      const s = skillFromBncc(e, 'ARTE', 'EF7');
      expect(validateBnccCode(s.bnccCode!, s.subject, s.schoolYear)).toBeNull();
      expect(s.description).toBe(e.text);
      expect(s.title.length).toBeLessThanOrEqual(70);
      expect(s.prerequisiteIds).toEqual([]);
    }
  });

  it('a importada vale o XP do seu ano e traz competências sugeridas para conferir', () => {
    const [e] = bnccFor(BNCC_HABILIDADES, 'MATEMATICA', 'EF1');
    expect(skillFromBncc(e, 'MATEMATICA', 'EF1').xpReward).toBe(20);
    const em = skillFromBncc({ code: 'EM13MAT401', text: BNCC_HABILIDADES.EM13MAT401 }, 'MATEMATICA', 'EM3');
    expect(em.xpReward).toBe(190);
    expect(em.competencies).toContain(2);
    expect(em.competenciesSuggested).toBe(true);
  });

  it('sugere a competência do componente e as que o texto indica', () => {
    expect(suggestCompetencies('EF89LP04', BNCC_HABILIDADES.EF89LP04)).toEqual(expect.arrayContaining([4, 7]));
    expect(suggestCompetencies('EF05CI08', BNCC_HABILIDADES.EF05CI08)).toEqual(expect.arrayContaining([2, 8]));
    expect(suggestCompetencies('EF69AR24', BNCC_HABILIDADES.EF69AR24)).toContain(3);
    // Toda habilidade da BNCC recebe ao menos uma, no máximo três, entre 1 e 10
    for (const [code, text] of Object.entries(BNCC_HABILIDADES)) {
      const s = suggestCompetencies(code, text);
      expect(s.length, code).toBeGreaterThan(0);
      expect(s.length, code).toBeLessThanOrEqual(3);
      expect(s.every(c => c >= 1 && c <= 10), code).toBe(true);
    }
  });

  it('título curto a partir do texto oficial', () => {
    expect(titleFromBncc('Inferir informações implícitas nos textos lidos.')).toBe('Inferir informações implícitas nos textos lidos');
    expect(titleFromBncc('Pontuar textos adequadamente.')).toBe('Pontuar textos adequadamente');
    // Oração curta demais ("Reconhecer que") não vira título
    expect(titleFromBncc(BNCC_HABILIDADES.EF09MA01)).toMatch(/^Reconhecer que, uma vez fixada.*…$/);
    expect(titleFromBncc('Contar a quantidade de objetos de coleções até 100 unidades e apresentar o resultado por registros verbais e simbólicos, em situações de seu interesse.'))
      .toMatch(/^Contar a quantidade de objetos.*…$/);
  });

  it('adicionar não duplica o que já está no catálogo', () => {
    const entries = bnccFor(BNCC_HABILIDADES, 'MATEMATICA', 'EF5');
    const before = INITIAL_SUBJECT_SKILLS.filter(s => s.subject === 'MATEMATICA' && s.schoolYear === 'EF5').length;
    const first = addBnccSkills(INITIAL_SUBJECT_SKILLS, entries, 'MATEMATICA', 'EF5');
    expect(first.added).toBe(entries.length - before);
    const again = addBnccSkills(first.skills, entries, 'MATEMATICA', 'EF5');
    expect(again.added).toBe(0);
    expect(new Set(first.skills.map(s => s.id)).size).toBe(first.skills.length);
    // O mesmo código de bloco pode entrar em outro ano
    const other = addBnccSkills(first.skills, bnccFor(BNCC_HABILIDADES, 'PORTUGUES', 'EF3').filter(e => e.code === 'EF35LP01'), 'PORTUGUES', 'EF4');
    expect(other.added).toBe(1);
  });
});
