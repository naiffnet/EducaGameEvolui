import type { ClassElection, ElectionBallot, ToolTrade } from '../types';
import { PROPOSAL_MAX } from './ClassElection';
import { sameJson } from './SyncMerge';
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

/** Passos que a equipe pode dar. O resultado só sai da contagem do servidor */
const ELECTION_STEPS: Record<string, readonly string[]> = {
  'CANDIDACY>CANDIDACY': ['candidates'],
  'CANDIDACY>VOTING': ['status', 'candidates'],
  'VOTING>COUNTING': ['status', 'paper'],
};

export const elections: CollectionRule<ClassElection> = {
  key: 'lms_class_elections',
  idOf: e => e.id,
  read: (e, v, ctx) => {
    if (isStaff(v)) return e;
    if (v.role !== 'STUDENT' || ctx.classOf?.(v.id) !== e.schoolClass) return null;
    const { paper: _hidden, ...visible } = e;
    void _hidden;
    return visible;
  },
  write: (before, after, v, ctx) => {
    if (isStaff(v)) {
      if (!after) return 'allow';
      if (!before) return after.status === 'CANDIDACY' && after.round === 1 && !after.result && !after.finalists ? 'allow' : 'deny';
      const fields = ELECTION_STEPS[`${before.status}>${after.status}`];
      return fields && onlyChanged(before, after, fields) && (after.status !== 'VOTING' || after.candidates.length > 0) ? 'allow' : 'deny';
    }
    // O aluno só põe, muda ou retira a própria candidatura, enquanto elas estão abertas
    if (v.role !== 'STUDENT' || !before || !after || before.status !== 'CANDIDACY' || ctx.classOf?.(v.id) !== before.schoolClass) return 'deny';
    const others = (e: ClassElection) => e.candidates.filter(c => c.id !== v.id);
    const mine = after.candidates.filter(c => c.id === v.id);
    const valid = mine.length === 0 || (mine.length === 1 && typeof mine[0].proposal === 'string' && mine[0].proposal.length <= PROPOSAL_MAX);
    return valid && onlyChanged(before, after, ['candidates']) && sameJson(others(before), others(after)) ? 'allow' : 'deny';
  },
};

export const ballots: CollectionRule<ElectionBallot> = {
  key: 'lms_election_ballots',
  idOf: b => b.id,
  // A equipe sabe quem já votou, para oferecer o papel a quem falta; em quem votou, ninguém lê
  read: (b, v) => (isStaff(v) || v.id === b.studentId ? { ...b, choice: '' } : null),
  write: (before, after, v, ctx) => (!before && after && v.role === 'STUDENT' && after.studentId === v.id && ctx.canVote?.(after) ? 'allow' : 'deny'),
};
