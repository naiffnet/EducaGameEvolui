import type { MasterObservation } from '../../types';
import { observationsOf } from '../../engine/MasterObservations';
import { collection } from '../collection';
import { KEYS } from '../storage';

const observations = collection<MasterObservation>(KEYS.OBSERVATIONS);

/** Observações do Mestre */
export const observationsRepository = {
  getObservationsOf: (studentId: string): MasterObservation[] => observationsOf(studentId, observations.list()),
  addObservation: (observation: MasterObservation) => observations.insert(observation),
  deleteObservation: (id: string) => observations.remove(id),
};
