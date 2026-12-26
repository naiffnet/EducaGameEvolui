/** Guilda: grupo de 3 a 5 colegas da mesma turma que faz missões em comum */
export interface Guild {
  id: string;
  name: string;
  emblem: string;
  schoolClass: string;
  /** A ordem define o papel de cada um na semana (engine/Guilds.ts) */
  memberIds: string[];
  createdAt: string;
}
