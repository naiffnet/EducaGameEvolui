import type { Mission, MissionSubmission } from '../../types';
import { isSubmissionOf } from '../../engine/MissionEngine';
import { collection } from '../collection';
import { KEYS } from '../storage';

const missions = collection<Mission>(KEYS.MISSIONS);
const submissions = collection<MissionSubmission>(KEYS.MISSION_SUBMISSIONS);

export const missionsRepository = {
  getMissions: (): Mission[] => missions.list(),
  addMission: (mission: Mission) => missions.insert(mission),
  updateMission: (mission: Mission) => missions.update(mission),
  deleteMission: (id: string) => missions.remove(id),
  getMissionSubmissions: (): MissionSubmission[] => submissions.list(),
  saveMissionSubmissions: (list: MissionSubmission[]) => submissions.save(list),
  addMissionSubmission: (submission: MissionSubmission) => submissions.insert(submission),
  getSubmissionsForStudent: (studentId: string): MissionSubmission[] => submissions.list().filter(s => isSubmissionOf(s, studentId)),
};
