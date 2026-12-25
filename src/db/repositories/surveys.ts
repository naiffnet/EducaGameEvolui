import type { FamilySurvey, FamilySurveyResponse } from '../../types';
import { newId } from '../../lib/ids';
import { collection } from '../collection';
import { KEYS, writeJson } from '../storage';

const surveys = collection<FamilySurvey>(KEYS.FAMILY_SURVEYS, { tolerant: true });
const responses = collection<FamilySurveyResponse>(KEYS.FAMILY_SURVEY_RESPONSES, { tolerant: true });

/** Escuta das famílias */
export const surveysRepository = {
  getFamilySurveys: (): FamilySurvey[] => surveys.list(),
  saveFamilySurvey: (survey: FamilySurvey) => surveys.upsert(survey, 'start'),
  getFamilySurveyResponses: (): FamilySurveyResponse[] => responses.list(),

  /** Uma resposta por responsável em cada pesquisa: responder de novo substitui a anterior */
  submitFamilySurveyResponse(surveyId: string, guardianId: string, answers: FamilySurveyResponse['answers']) {
    const list = surveysRepository.getFamilySurveyResponses().filter(r => !(r.surveyId === surveyId && r.guardianId === guardianId));
    list.push({ id: newId('resp'), surveyId, guardianId, answers, answeredAt: new Date().toISOString() });
    writeJson(KEYS.FAMILY_SURVEY_RESPONSES, list);
  },
};
