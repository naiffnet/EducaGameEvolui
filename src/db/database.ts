import { initializeDB, migrateUsers } from './initialize';
import { usersRepository } from './repositories/users';
import { coursesRepository } from './repositories/courses';
import { auditRepository } from './repositories/audit';
import { configRepository } from './repositories/config';
import { sessionRepository } from './repositories/session';
import { academicRepository } from './repositories/academic';
import { attendanceRepository } from './repositories/attendance';
import { missionsRepository } from './repositories/missions';
import { guardiansRepository } from './repositories/guardians';
import { surveysRepository } from './repositories/surveys';
import { yearClosingsRepository } from './repositories/yearClosings';
import { invoicesRepository } from './repositories/invoices';
import { communicationRepository } from './repositories/communication';
import { shopRepository } from './repositories/shop';
import { bossFightsRepository } from './repositories/bossFights';
import { supportRepository } from './repositories/support';
import { skillsRepository } from './repositories/skills';
import { heroEventsRepository } from './repositories/heroEvents';
import { heroJournalRepository } from './repositories/heroJournal';
import { trainingRepository } from './repositories/training';
import { observationsRepository } from './repositories/observations';
import { guildsRepository } from './repositories/guilds';
import { seasonsRepository } from './repositories/seasons';
import { electionsRepository } from './repositories/elections';
import { toolTradesRepository } from './repositories/toolTrades';
import { addUser, deleteUser } from './services/accounts';
import { reviewMissionSubmission } from './services/reviewMission';
import { assessSkill } from './services/assessSkill';
import { claimBossReward, getBossFightProgress } from './services/bossFight';
import { ensureWelcomeMission } from './services/welcomeMission';
import { createRescueMission } from './services/rescueMission';
import { getWeeklyNote } from './services/weeklyNote';
import { buyItem, buyTool, lightTool, wearItem } from './services/shop';
import { approveToolTrade } from './services/toolTrades';
import { resetDB } from './services/reset';

// Antes de qualquer leitura: grava a semente do que falta e completa contas antigas
initializeDB();
migrateUsers();

/** Banco do app: reúne os repositórios (um por assunto) e os serviços (que mexem em vários). */
export const db = {
  ...usersRepository,
  ...coursesRepository,
  ...auditRepository,
  ...configRepository,
  ...sessionRepository,
  ...academicRepository,
  ...attendanceRepository,
  ...missionsRepository,
  ...guardiansRepository,
  ...surveysRepository,
  ...yearClosingsRepository,
  ...invoicesRepository,
  ...communicationRepository,
  ...shopRepository,
  ...bossFightsRepository,
  ...supportRepository,
  ...skillsRepository,
  ...heroEventsRepository,
  ...heroJournalRepository,
  ...trainingRepository,
  ...observationsRepository,
  ...guildsRepository,
  ...seasonsRepository,
  ...toolTradesRepository,
  ...electionsRepository,
  addUser,
  deleteUser,
  reviewMissionSubmission,
  assessSkill,
  getBossFightProgress,
  claimBossReward,
  ensureWelcomeMission,
  createRescueMission,
  getWeeklyNote,
  buyItem,
  buyTool,
  lightTool,
  wearItem,
  approveToolTrade,
  resetDB,
};
