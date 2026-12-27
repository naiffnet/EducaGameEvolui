import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, String(v)); },
    removeItem: (k: string) => { data.delete(k); },
    clear: () => data.clear(),
  });
  vi.stubEnv('VITE_API_URL', '');
});

import { collection } from '../src/db/collection';
import { KEYS } from '../src/db/storage';

interface Item { id: string; name?: string }
const KEY = 'teste';
const items = collection<Item>(KEY);
const ids = () => items.list().map(i => i.id);

beforeEach(() => localStorage.clear());

describe('Coleção', () => {
  it('insere no fim ou no início, atualiza no lugar e remove', () => {
    items.insert({ id: 'a' });
    items.insert({ id: 'b' });
    items.insert({ id: 'c' }, 'start');
    expect(ids()).toEqual(['c', 'a', 'b']);

    items.upsert({ id: 'a', name: 'novo' }, 'start');
    expect(items.list()[1]).toEqual({ id: 'a', name: 'novo' });

    items.remove('c');
    expect(ids()).toEqual(['a', 'b']);
  });

  it('atualizar registro que não existe não grava nada', () => {
    expect(items.update({ id: 'x' })).toBe(false);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('dados ilegíveis dão erro em vez de serem apagados pela próxima gravação', () => {
    localStorage.setItem(KEY, '{ruim');
    expect(() => items.insert({ id: 'a' })).toThrow();
    expect(localStorage.getItem(KEY)).toBe('{ruim');
    expect(collection<Item>(KEY, { tolerant: true }).list()).toEqual([]);
  });
});

it('as chaves salvas nos navegadores e no servidor não mudam', () => {
  expect(Object.values(KEYS).sort()).toMatchInlineSnapshot(`
    [
      "lms_academic_records",
      "lms_announcements",
      "lms_attendance",
      "lms_attendance_cases",
      "lms_audit_logs",
      "lms_boss_fights",
      "lms_class_elections",
      "lms_config",
      "lms_courses",
      "lms_current_user_id",
      "lms_direct_messages",
      "lms_election_ballots",
      "lms_family_survey_responses",
      "lms_family_surveys",
      "lms_finance_entries",
      "lms_guardian_links",
      "lms_guilds",
      "lms_hero_events",
      "lms_hero_journal",
      "lms_invoices",
      "lms_master_observations",
      "lms_mission_submissions",
      "lms_missions",
      "lms_school_reports",
      "lms_seasons",
      "lms_skill_assessments",
      "lms_student_appointments",
      "lms_subject_skills",
      "lms_tool_trades",
      "lms_training_questions",
      "lms_training_records",
      "lms_user_inventories",
      "lms_users",
      "lms_year_closings",
    ]
  `);
});
