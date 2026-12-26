import type { ToolTrade } from '../../types';
import { swapTools } from '../../engine/ToolTrades';
import { shopRepository } from '../repositories/shop';
import { toolTradesRepository } from '../repositories/toolTrades';

/** O professor aprova: as ferramentas mudam de mão, apagadas. false se a troca já não é possível */
export function approveToolTrade(tradeId: string, reviewerId: string): boolean {
  const trade: ToolTrade | undefined = toolTradesRepository.getToolTrades().find(t => t.id === tradeId);
  if (trade?.status !== 'ACCEPTED') return false;
  const swapped = swapTools(shopRepository.getUserInventory(trade.fromId), shopRepository.getUserInventory(trade.toId), trade);
  if (!swapped) return false;
  shopRepository.saveUserInventory(trade.fromId, swapped.from);
  shopRepository.saveUserInventory(trade.toId, swapped.to);
  toolTradesRepository.saveToolTrade({ ...trade, status: 'APPROVED', reviewedBy: reviewerId });
  return true;
}
