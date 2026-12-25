import type { Course } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';

const courses = collection<Course>(KEYS.COURSES);

export const coursesRepository = {
  getCourses: (): Course[] => courses.list(),
  saveCourses: (list: Course[]) => courses.save(list),
  addCourse: (course: Course) => courses.insert(course),
  updateCourse: (course: Course) => courses.update(course),
};
