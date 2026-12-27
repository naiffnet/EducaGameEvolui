/** Vida da turma: trocas de ferramentas de estudo e eleição de líder e vice-líder */

/** PROPOSED espera o colega; ACCEPTED espera o professor */
export type ToolTradeStatus = 'PROPOSED' | 'ACCEPTED' | 'APPROVED' | 'DECLINED' | 'NOT_AUTHORIZED' | 'CANCELLED';

export interface TradedTool {
  id: string;
  skillId: string;
}

export interface ToolTrade {
  id: string;
  schoolClass: string;
  fromId: string;
  toId: string;
  offered: TradedTool;
  /** Habilidades que quem propôs ainda não tem: o colega escolhe uma ferramenta sua entre elas */
  wantedSkillIds: string[];
  /** O que o colega dá em troca; ausente enquanto ele não aceita */
  given?: TradedTool;
  status: ToolTradeStatus;
  createdAt: string;
  answeredAt?: string;
  reviewedBy?: string;
}

/** COUNTING é o pedido de contagem: o servidor conta e devolve CLOSED ou um segundo turno em VOTING */
export type ElectionStatus = 'CANDIDACY' | 'VOTING' | 'COUNTING' | 'CLOSED';
export type LeaderTerm = 'BIMESTER' | 'SEMESTER' | 'YEAR';

export interface ElectionCandidate {
  /** Id do aluno */
  id: string;
  proposal: string;
}

/** Eleição de líder e vice-líder de uma turma. O número de votos nunca é guardado */
export interface ClassElection {
  id: string;
  schoolClass: string;
  status: ElectionStatus;
  round: 1 | 2;
  candidates: ElectionCandidate[];
  /** Segundo turno: só quem empatou */
  finalists?: string[];
  /** Vazio = ninguém foi eleito. No segundo turno só para vice, já traz o líder */
  result?: { leaderId?: string; viceId?: string; byDraw?: boolean };
  /** Votos em papel somados na contagem; apagados logo depois */
  paper?: Record<string, number>;
  /** Último dia do mandato (AAAA-MM-DD) */
  termEndsOn: string;
  createdBy: string;
  createdAt: string;
  closedAt?: string;
}

/** Voto secreto: quem lê recebe a escolha em branco, inclusive a equipe. Apagado depois da contagem */
export interface ElectionBallot {
  id: string;
  electionId: string;
  studentId: string;
  choice: string;
}
