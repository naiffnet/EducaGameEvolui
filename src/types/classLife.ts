/** Vida da turma: trocas de ferramentas de estudo entre colegas */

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
