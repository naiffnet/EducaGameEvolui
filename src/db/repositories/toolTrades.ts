import type { ToolTrade } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';

const trades = collection<ToolTrade>(KEYS.TOOL_TRADES);

/** Trocas de ferramentas de estudo entre colegas */
export const toolTradesRepository = {
  getToolTrades: (): ToolTrade[] => trades.list(),
  saveToolTrade: (trade: ToolTrade) => trades.upsert(trade),
};
