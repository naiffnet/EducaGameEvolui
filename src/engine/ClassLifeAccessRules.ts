import type { ToolTrade } from '../types';
import { isOpenTrade } from './ToolTrades';
import { isStaff, onlyChanged, type CollectionRule } from './AccessCore';

/** Quem vê e altera a vida da turma */

/** Só a equipe e os dois colegas sabem da troca */
export const toolTrades: CollectionRule<ToolTrade> = {
  key: 'lms_tool_trades',
  idOf: t => t.id,
  read: (t, v) => (isStaff(v) || v.id === t.fromId || v.id === t.toId ? t : null),
  write: (before, after, v, ctx) => {
    if (isStaff(v)) return 'allow';
    if (v.role !== 'STUDENT' || !after) return 'deny';
    if (!before) return after.fromId === v.id && ctx.isFairProposal?.(after) ? 'allow' : 'deny';
    // Quem pediu só cancela; o colega aceita ou recusa. Aprovar é do professor
    if (v.id === before.fromId) return isOpenTrade(before) && after.status === 'CANCELLED' && onlyChanged(before, after, ['status', 'answeredAt']) ? 'allow' : 'deny';
    const answered = after.status === 'DECLINED' || (after.status === 'ACCEPTED' && !!after.given && before.wantedSkillIds.includes(after.given.skillId));
    return v.id === before.toId && before.status === 'PROPOSED' && answered && onlyChanged(before, after, ['status', 'answeredAt', 'given']) ? 'allow' : 'deny';
  },
};
