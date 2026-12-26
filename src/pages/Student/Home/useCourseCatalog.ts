import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { Course } from '../../../types';

export type CourseLevel = 'All' | Course['difficulty'];

/** Catálogo de cursos: filtros, matrícula e progresso de quem está usando */
export function useCourseCatalog() {
  const { currentUser, refreshUser } = useAuth();
  const { addLog } = useSystem();
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [filterEnrolled, setFilterEnrolled] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<CourseLevel>('All');

  useEffect(() => {
    setCourses(db.getCourses());
  }, [currentUser]);

  const handleEnroll = (courseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;

    const updatedUser = { ...currentUser };
    if (!updatedUser.enrolledCourses.includes(courseId)) {
      updatedUser.enrolledCourses.push(courseId);
      db.updateUser(updatedUser);
      refreshUser();

      const courseName = courses.find(c => c.id === courseId)?.title || courseId;
      addLog(
        'Matrícula em Curso',
        `Estudante matriculou-se no curso: ${courseName}`
      );
    }
  };

  const getCourseProgress = (course: Course) => {
    if (!currentUser) return 0;

    let totalLessons = 0;
    let completedLessonsCount = 0;

    course.modules.forEach(module => {
      module.lessons.forEach(lesson => {
        totalLessons++;
        if (currentUser.completedLessons.includes(lesson.id)) {
          completedLessonsCount++;
        }
      });
    });

    if (totalLessons === 0) return 0;
    return Math.round((completedLessonsCount / totalLessons) * 100);
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          course.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;

    const matchesLevel = selectedLevel === 'All' || course.difficulty === selectedLevel;

    const isEnrolled = currentUser?.enrolledCourses.includes(course.id);
    const matchesEnrollment = !filterEnrolled || isEnrolled;

    return matchesSearch && matchesCategory && matchesLevel && matchesEnrollment;
  });

  // Get distinct categories
  const categories = ['All', ...Array.from(new Set(courses.map(c => c.category)))];

  return {
    filteredCourses, categories, handleEnroll, getCourseProgress,
    searchQuery, setSearchQuery, selectedCategory, setSelectedCategory,
    filterEnrolled, setFilterEnrolled, selectedLevel, setSelectedLevel,
  };
}

export type CourseCatalog = ReturnType<typeof useCourseCatalog>;
