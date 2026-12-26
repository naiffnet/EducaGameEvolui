import type { Mission, MissionPath, SubjectSkill, User } from '../../types';
import { buildRescueMission } from '../../engine/RescueMission';
import { coursesRepository } from '../repositories/courses';
import { missionsRepository } from '../repositories/missions';

/** Cria uma Missão de Resgate para os alunos indicados, no curso do professor em que eles estão */
export function createRescueMission(skill: SubjectSkill, students: User[], teacher: User, path?: MissionPath): Mission | null {
  if (students.length === 0) return null;
  const courses = coursesRepository.getCourses();
  const mine = courses.filter(c => c.instructorId === teacher.id);
  const options = mine.length ? mine : courses;
  const course = options.find(c => students.some(s => s.enrolledCourses.includes(c.id))) ?? options[0];
  const mission = buildRescueMission(skill, students.map(s => s.id), teacher, course?.id ?? '', path);
  missionsRepository.addMission(mission);
  return mission;
}
