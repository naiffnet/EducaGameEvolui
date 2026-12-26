import type { TrainingQuestion, TrainingRecord } from '../../types';
import { scheduleReview } from '../../engine/HeroTraining';
import { collection } from '../collection';
import { KEYS } from '../storage';

const questions = collection<TrainingQuestion>(KEYS.TRAINING_QUESTIONS);
const records = collection<TrainingRecord>(KEYS.TRAINING_RECORDS);

/** Treino do Herói: perguntas dos professores e a agenda de revisão de cada aluno */
export const trainingRepository = {
  getTrainingQuestions: (): TrainingQuestion[] => questions.list(),
  saveTrainingQuestion: (question: TrainingQuestion) => questions.upsert(question, 'start'),
  deleteTrainingQuestion: (id: string) => questions.remove(id),
  getTrainingRecords: (): TrainingRecord[] => records.list(),
  recordTrainingAnswer: (studentId: string, questionId: string, correct: boolean) => {
    const previous = records.list().find(r => r.studentId === studentId && r.questionId === questionId);
    records.upsert(scheduleReview(studentId, questionId, previous, correct));
  },
};
