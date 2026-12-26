import type { ClassElection, ElectionBallot } from '../../types';
import { ballotId, settleElections } from '../../engine/ClassElection';
import { collection } from '../collection';
import { SERVER_MODE } from '../serverSync';
import { KEYS } from '../storage';
import { usersRepository } from './users';

const elections = collection<ClassElection>(KEYS.CLASS_ELECTIONS);
const ballots = collection<ElectionBallot>(KEYS.ELECTION_BALLOTS);

/** Sem servidor, a contagem é feita aqui; com servidor, só ele vê os votos */
function settle() {
  if (SERVER_MODE) return;
  const settled = settleElections(elections.list(), ballots.list(), usersRepository.getUsers(), new Date());
  elections.save(settled.elections);
  ballots.save(settled.ballots);
}

/** Eleição de líder e vice-líder de turma */
export const electionsRepository = {
  getElections: (): ClassElection[] => elections.list(),
  saveElection(election: ClassElection) { elections.upsert(election); settle(); },
  deleteElection(id: string) { elections.remove(id); settle(); },
  /** Quem já votou nesta votação. A escolha não é lida pelas telas */
  getVoterIds: (e: ClassElection): string[] => ballots.list().filter(b => b.id === ballotId(e, b.studentId)).map(b => b.studentId),
  castVote(e: ClassElection, studentId: string, choice: string) {
    const id = ballotId(e, studentId);
    if (!ballots.list().some(b => b.id === id)) ballots.insert({ id, electionId: e.id, studentId, choice });
  },
};
