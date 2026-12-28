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

import { Store } from '../server/store.ts';
import { createApi } from '../server/api.ts';
import { seedDemo } from '../server/seed.ts';
import { SEED_DEMO_PASSWORD } from '../src/db/seedData';
import { describeKept, discardKept, importKept, keepDeviceData } from '../src/db/deviceImport';
import type { FinanceEntry, SchoolReport, StudentAppointment } from '../src/types';

const ANA = 'user-student', PROF = 'user-instructor';
let api: ReturnType<typeof createApi>;
const enter = (email: string) => (api.login(`${email}@escola.com`, SEED_DEMO_PASSWORD, '1').body as { token: string }).token;
const see = (token: string, key: string) => ((api.sync(token).body as { collections: Record<string, any> }).collections[key] ?? []) as any[];
const send = (token: string, key: string, item: object, base?: object) => api.write(token, key, { changes: [{ item, base }], removed: [] }).status;
const remove = (token: string, key: string, id: string) => api.write(token, key, { changes: [], removed: [id] }).status;

const report = (extra: Partial<SchoolReport> = {}): SchoolReport => ({
  id: 'rep-t', protocolNumber: 'PROT-T', isAnonymous: true, category: 'BULLYING', urgency: 'NORMAL', location: 'Pátio', incidentDate: '2026-12-01',
  description: 'Relato', status: 'PENDING', createdAt: '2026-12-01T12:00:00Z', ...extra,
});

beforeEach(() => {
  localStorage.clear();
  const store = new Store(':memory:', { scryptCost: 1024 });
  seedDemo(store);
  api = createApi(store);
});

describe('Financeiro no servidor', () => {
  it('só a gestão e a família do aluno recebem cobranças; só a gestão altera', () => {
    const manager = enter('carla.coordenacao'), family = enter('paulo.silva');
    const other = { ...see(manager, 'lms_invoices')[0], id: 'inv-ju', studentId: 'user-student-juliana' };
    expect(send(manager, 'lms_invoices', other)).toBe(200);
    expect(see(manager, 'lms_invoices')).toHaveLength(5);
    expect(see(family, 'lms_invoices').map(i => i.id)).toEqual(['inv-1', 'inv-2', 'inv-3', 'inv-4']); // Ana e Pedro
    for (const who of ['ana.silva', 'pedro.alves', 'marcos.paulo']) expect(see(enter(who), 'lms_invoices'), who).toEqual([]);
    const mine = see(family, 'lms_invoices')[1]; // em aberto
    expect(send(family, 'lms_invoices', { ...mine, status: 'PAID' }, mine)).not.toBe(200);
    expect(send(manager, 'lms_invoices', { ...mine, amount: 1 }, mine)).toBe(200);
  });

  it('contas da escola ficam só com a gestão', () => {
    const entry: FinanceEntry = { id: 'fin-t', kind: 'OUT', description: 'Luz', category: 'Manutenção', amount: 10, dueDate: '2026-12-10', createdAt: '2026-12-01T00:00:00Z' };
    expect(send(enter('mariana.admin'), 'lms_finance_entries', entry)).toBe(200);
    expect(see(enter('carla.coordenacao'), 'lms_finance_entries')).toHaveLength(1);
    for (const who of ['marcos.paulo', 'paulo.silva', 'ana.silva']) {
      expect(see(enter(who), 'lms_finance_entries'), who).toEqual([]);
      expect(send(enter(who), 'lms_finance_entries', { ...entry, id: 'x' }), who).not.toBe(200);
    }
  });
});

describe('Ouvidoria no servidor', () => {
  it('relato anônimo com o nome de quem enviou é recusado, e o enviado só a gestão lê', () => {
    const ana = enter('ana.silva');
    expect(send(ana, 'lms_school_reports', report({ reporterStudentId: ANA }))).not.toBe(200);
    expect(send(ana, 'lms_school_reports', report())).toBe(200);
    for (const who of ['ana.silva', 'pedro.alves', 'marcos.paulo', 'paulo.silva']) expect(see(enter(who), 'lms_school_reports').map(r => r.id), who).not.toContain('rep-t');
    const manager = enter('mariana.admin');
    expect(see(manager, 'lms_school_reports').find(r => r.id === 'rep-t')).not.toHaveProperty('reporterStudentId');
    expect(JSON.stringify(see(manager, 'lms_audit_logs').filter(l => /relato|report|ouvid/i.test(l.action + l.details) && l.userId === ANA && !/Recusada/.test(l.action)))).toBe('[]');
  });

  it('o aluno acompanha o relato identificado, mas não o altera, não usa o nome de outro e ninguém apaga', () => {
    const ana = enter('ana.silva'), manager = enter('carla.coordenacao');
    const mine = report({ id: 'rep-i', isAnonymous: false, reporterStudentId: ANA, reporterStudentName: 'Ana' });
    expect(send(ana, 'lms_school_reports', { ...mine, id: 'falso', reporterStudentId: 'user-student-pedro' })).not.toBe(200);
    expect(send(ana, 'lms_school_reports', mine)).toBe(200);
    expect(send(ana, 'lms_school_reports', { ...mine, status: 'ARCHIVED' }, mine)).not.toBe(200);
    expect(send(manager, 'lms_school_reports', { ...mine, status: 'ACTION_TAKEN', resolutionNotes: 'Conversamos.' }, mine)).toBe(200);
    expect(send(manager, 'lms_school_reports', { ...mine, description: 'outra' }, mine)).not.toBe(200);
    expect(see(ana, 'lms_school_reports').find(r => r.id === 'rep-i').resolutionNotes).toBe('Conversamos.');
    expect(remove(manager, 'lms_school_reports', 'rep-i')).not.toBe(200);
  });

  it('o aluno pede e cancela o atendimento; quem atende confirma', () => {
    const appt: StudentAppointment = {
      id: 'appt-t', studentId: ANA, studentName: 'Ana', targetStaffId: PROF, targetStaffName: 'Marcos', targetStaffRole: 'INSTRUCTOR',
      mode: 'PRESENTIAL', category: 'ACADEMIC_DOUBT', date: '2026-12-10', timeSlot: '10:30', subject: 'Dúvida', status: 'PENDING', createdAt: '2026-12-01T12:00:00Z',
    };
    const ana = enter('ana.silva'), prof = enter('marcos.paulo');
    expect(send(ana, 'lms_student_appointments', { ...appt, id: 'ja', status: 'CONFIRMED' })).not.toBe(200);
    expect(send(ana, 'lms_student_appointments', appt)).toBe(200);
    expect(send(ana, 'lms_student_appointments', { ...appt, status: 'CONFIRMED' }, appt)).not.toBe(200);
    expect(send(prof, 'lms_student_appointments', { ...appt, status: 'CONFIRMED' }, appt)).toBe(200);
    expect(see(enter('pedro.alves'), 'lms_student_appointments').map(a => a.id)).not.toContain('appt-t');
    expect(send(ana, 'lms_student_appointments', { ...appt, status: 'CANCELLED' }, { ...appt, status: 'CONFIRMED' })).toBe(200);
  });
});

it('comunicado de turma chega só à turma e às famílias dela; o professor altera só o seu', () => {
  const ids = (who: string) => see(enter(who), 'lms_announcements').map(a => a.id);
  for (const who of ['ana.silva', 'paulo.silva', 'marcos.paulo']) expect(ids(who), who).toEqual(['anc-1', 'anc-2']);
  expect(ids('juliana.santos')).toEqual(['anc-1']);
  const prof = enter('marcos.paulo');
  expect(remove(prof, 'lms_announcements', 'anc-1')).not.toBe(200);
  expect(remove(prof, 'lms_announcements', 'anc-2')).toBe(200);
});

it('cursos chegam a todos e só a equipe altera', () => {
  const [course] = see(enter('ana.silva'), 'lms_courses');
  expect(course).toBeDefined();
  expect(send(enter('ana.silva'), 'lms_courses', { ...course, title: 'x' }, course)).not.toBe(200);
  expect(send(enter('marcos.paulo'), 'lms_courses', { ...course, title: 'Novo' }, course)).toBe(200);
});

describe('O que estava guardado só neste aparelho', () => {
  const put = (key: string, items: { id: string }[]) => localStorage.setItem(key, JSON.stringify(items));

  it('é guardado uma vez, sem os exemplos, e a gestão envia sem repetir', () => {
    put('lms_invoices', [{ id: 'inv-1' }, { id: 'inv-real' }, { id: 'inv-2-real' }]);
    keepDeviceData(true);
    localStorage.removeItem('lms_invoices'); // a primeira sincronização limpa a coleção
    put('lms_invoices', [{ id: 'inv-real' }]); // e outro aparelho já enviou esta
    keepDeviceData(true);
    expect(describeKept()).toBe('cobranças (1)');
    importKept();
    expect(JSON.parse(localStorage.getItem('lms_invoices')!).map((i: { id: string }) => i.id)).toEqual(['inv-real', 'inv-2-real']);
    expect(describeKept()).toBe('');
  });

  it('não guarda o que já veio do servidor, nem nada no modo demonstração, e pode ser descartado', () => {
    put('lms_invoices', [{ id: 'a' }]);
    keepDeviceData(false);
    expect(describeKept()).toBe('');
    localStorage.setItem('lms_sync_base:lms_invoices', '[]');
    put('lms_courses', [{ id: 'c' }]);
    keepDeviceData(true);
    localStorage.removeItem('lms_courses');
    expect(describeKept()).toBe('cursos (1)');
    discardKept();
    expect(describeKept()).toBe('');
  });
});
