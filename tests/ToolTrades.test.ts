import { beforeEach, describe, expect, it } from 'vitest';
import { Store } from '../server/store.ts';
import { createApi } from '../server/api.ts';
import { seedDemo } from '../server/seed.ts';
import { SEED_DEMO_PASSWORD } from '../src/db/seedData';
import { swapTools, tradeBlock } from '../src/engine/ToolTrades';
import type { SystemConfig, ToolTrade, User, UserInventory } from '../src/types';

const ANA = 'user-student', PEDRO = 'user-student-pedro';
const inv = (...tools: UserInventory['tools'] & object): UserInventory => ({ coins: 0, ownedItemIds: [], unlockedSkillIds: [], tools });
const trade = (extra: Partial<ToolTrade> = {}): ToolTrade => ({
  id: 't1', schoolClass: '9º Ano A', fromId: ANA, toId: PEDRO, offered: { id: 'a', skillId: 's-a' }, wantedSkillIds: ['s-b'],
  status: 'PROPOSED', createdAt: '2026-05-01T12:00:00Z', ...extra,
});

describe('Troca de ferramentas', () => {
  it('troca uma por outra e as duas chegam apagadas', () => {
    const given = { id: 'b', skillId: 's-b' };
    const from = inv({ id: 'a', skillId: 's-a', litAt: 'x' }), to = inv({ ...given, litAt: 'x' });
    const after = swapTools(from, to, trade({ given }))!;
    expect(after.from.tools).toEqual([given]);
    expect(after.to.tools).toEqual([{ id: 'a', skillId: 's-a' }]);
    expect(swapTools(inv(), to, trade({ given }))).toBeNull();
    expect(swapTools(from, inv({ ...given }, { id: 'c', skillId: 's-a' }), trade({ given }))).toBeNull();
  });

  it('um pedido por vez, e sem insistir com quem acabou de recusar', () => {
    const now = new Date('2026-05-05T12:00:00Z');
    expect(tradeBlock(ANA, PEDRO, [trade()], now)).toMatch(/em andamento/);
    const refused = trade({ status: 'DECLINED', answeredAt: '2026-05-02T12:00:00Z' });
    expect(tradeBlock(ANA, PEDRO, [refused], now)).toMatch(/7 dias/);
    expect(tradeBlock(ANA, 'outro', [refused], now)).toBeNull();
    expect(tradeBlock(ANA, PEDRO, [refused], new Date('2026-05-10T12:00:00Z'))).toBeNull();
  });
});

describe('Trocas no servidor', () => {
  let store: Store;
  let api: ReturnType<typeof createApi>;
  const enter = (name: string) => (api.login(`${name}@escola.com`, SEED_DEMO_PASSWORD, '1').body as { token: string }).token;
  const send = (token: string, item: ToolTrade, base?: ToolTrade) => api.write(token, 'lms_tool_trades', { changes: [{ item, base }], removed: [] }).status;
  const seen = (name: string) => ((api.sync(enter(name)).body as { collections: Record<string, unknown[]> }).collections.lms_tool_trades ?? []).length;

  beforeEach(() => {
    store = new Store(':memory:', { scryptCost: 1024 });
    seedDemo(store);
    api = createApi(store);
    store.set('lms_users', store.get<User[]>('lms_users')!.map(u => (u.id === PEDRO ? { ...u, schoolClass: '9º Ano A' } : u)));
    store.set('lms_user_inventories', { [ANA]: inv({ id: 'a', skillId: 's-a' }), [PEDRO]: inv({ id: 'b', skillId: 's-b' }) });
    store.set('lms_config', { ...store.get<SystemConfig>('lms_config')!, toolTradesEnabled: true });
  });

  it('só com a gestão ligando, entre colegas e com ferramenta de verdade', () => {
    const ana = enter('ana.silva');
    expect(send(ana, trade({ offered: { id: 'falsa', skillId: 's-a' } }))).toBe(403);
    expect(send(ana, trade({ status: 'APPROVED' }))).toBe(403);
    expect(send(ana, trade({ fromId: PEDRO, toId: ANA, offered: { id: 'b', skillId: 's-b' } }))).toBe(403);
    store.set('lms_config', { ...store.get<SystemConfig>('lms_config')!, toolTradesEnabled: false });
    expect(send(ana, trade())).toBe(403);
    store.set('lms_config', { ...store.get<SystemConfig>('lms_config')!, toolTradesEnabled: true });
    expect(send(ana, trade())).toBe(200);
  });

  it('o colega responde, o professor aprova, e ninguém mais vê', () => {
    const ana = enter('ana.silva'), pedro = enter('pedro.alves');
    send(ana, trade());
    expect(send(ana, trade({ status: 'ACCEPTED', given: { id: 'b', skillId: 's-b' } }), trade())).toBe(403);
    const accepted = trade({ status: 'ACCEPTED', given: { id: 'b', skillId: 's-b' } });
    expect(send(pedro, { ...accepted, given: { id: 'z', skillId: 'nao-pedida' } }, trade())).toBe(403);
    expect(send(pedro, accepted, trade())).toBe(200);
    expect(send(pedro, { ...accepted, status: 'APPROVED' }, accepted)).toBe(403);
    expect([seen('ana.silva'), seen('pedro.alves'), seen('paulo.silva')]).toEqual([1, 1, 0]);
    expect(send(enter('marcos.paulo'), { ...accepted, status: 'APPROVED' }, accepted)).toBe(200);
  });

  it('excluir a conta de um dos dois apaga a troca', () => {
    send(enter('ana.silva'), trade());
    api.write(enter('mariana.admin'), 'lms_users', { changes: [], removed: [PEDRO] });
    expect(store.get('lms_tool_trades')).toEqual([]);
  });
});
