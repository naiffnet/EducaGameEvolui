import type { ToolTrade, ToolTradeStatus, User, UserInventory } from '../types';

/**
 * Troca de ferramentas de estudo: uma por outra, entre colegas da mesma turma, sem moedas. O colega
 * aceita, o professor aprova e as duas ferramentas chegam apagadas: quem recebe precisa praticar.
 */
const RETRY_DAYS = 7;

export const TRADE_STATUS: Record<ToolTradeStatus, string> = {
  PROPOSED: 'Esperando a resposta do colega',
  ACCEPTED: 'Esperando a aprovação do professor',
  APPROVED: 'Troca feita',
  DECLINED: 'O colega preferiu não trocar agora',
  NOT_AUTHORIZED: 'O professor não autorizou esta troca',
  CANCELLED: 'Pedido cancelado',
};

export const isOpenTrade = (t: Pick<ToolTrade, 'status'>) => t.status === 'PROPOSED' || t.status === 'ACCEPTED';

/** Por que este aluno não pode pedir agora a este colega; null se pode. Evita insistência */
export function tradeBlock(fromId: string, toId: string, trades: ToolTrade[], now: Date): string | null {
  if (trades.some(t => t.fromId === fromId && isOpenTrade(t))) return 'Você já tem um pedido em andamento. Espere a resposta ou cancele.';
  const since = now.getTime() - RETRY_DAYS * 24 * 60 * 60 * 1000;
  const refused = trades.some(t => t.fromId === fromId && t.toId === toId && t.status === 'DECLINED' && new Date(t.answeredAt ?? t.createdAt).getTime() > since);
  return refused ? `Este colega já respondeu que não quer trocar. Você pode pedir de novo depois de ${RETRY_DAYS} dias.` : null;
}

interface TradeWorld {
  enabled: boolean;
  users: User[];
  trades: ToolTrade[];
  inventories: Record<string, UserInventory>;
}

/** O servidor confere o pedido: trocas ligadas, mesma turma, ferramenta de verdade e sem insistência */
export function isFairProposal(trade: ToolTrade, { enabled, users, trades, inventories }: TradeWorld, now: Date): boolean {
  const classOf = (id: string) => users.find(u => u.id === id && u.role === 'STUDENT')?.schoolClass;
  return enabled && trade.status === 'PROPOSED' && !trade.given && !trade.reviewedBy && trade.fromId !== trade.toId
    && !!trade.schoolClass && classOf(trade.fromId) === trade.schoolClass && classOf(trade.toId) === trade.schoolClass
    && !!inventories[trade.fromId]?.tools?.some(t => t.id === trade.offered.id && t.skillId === trade.offered.skillId)
    && tradeBlock(trade.fromId, trade.toId, trades, now) === null;
}

/** Os dois inventários depois da troca; null se alguém já não tem a ferramenta ou ficaria com duas iguais */
export function swapTools(from: UserInventory, to: UserInventory, { offered, given }: ToolTrade): { from: UserInventory; to: UserInventory } | null {
  if (!given) return null;
  const has = (inv: UserInventory, tool: { id: string; skillId: string }) => inv.tools?.some(t => t.id === tool.id && t.skillId === tool.skillId);
  if (!has(from, offered) || !has(to, given)) return null;
  const move = (inv: UserInventory, out: string, tool: { id: string; skillId: string }) => {
    const rest = inv.tools!.filter(t => t.id !== out);
    // Sem litAt: chega apagada
    return rest.some(t => t.skillId === tool.skillId) ? null : { ...inv, tools: [...rest, { id: tool.id, skillId: tool.skillId }] };
  };
  const after = { from: move(from, offered.id, given), to: move(to, given.id, offered) };
  return after.from && after.to ? { from: after.from, to: after.to } : null;
}
