import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { Course } from '../../../types';

/** Catálogo de cursos: filtros, matrícula e progresso de quem está usando */
export function useCourseCatalog() {
  const { currentUser, refreshUser } = useAuth();
  const { addLog } = useSystem();
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [filterEnrolled, setFilterEnrolled] = useState(false);
  const [selectedYearRange, setSelectedYearRange] = useState<string>('All');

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

    // Simulate matching "Year Range" (Year Level filter) from image
    let matchesYear = true;
    if (selectedYearRange !== 'All') {
      if (selectedYearRange === 'Year 7-9' && course.difficulty !== 'Iniciante') matchesYear = false;
      if (selectedYearRange === 'Year 10-11' && course.difficulty !== 'Intermediário') matchesYear = false;
      if (selectedYearRange === 'Year 12-13' && course.difficulty !== 'Avançado') matchesYear = false;
      if (selectedYearRange === 'Year 14-15') matchesYear = true; // matches all
      if (selectedYearRange === 'Year 16-17') matchesYear = true; // matches all
    }

    const isEnrolled = currentUser?.enrolledCourses.includes(course.id);
    const matchesEnrollment = !filterEnrolled || isEnrolled;

    return matchesSearch && matchesCategory && matchesYear && matchesEnrollment;
  });

  // Get distinct categories
  const categories = ['All', ...Array.from(new Set(courses.map(c => c.category)))];

  return {
    filteredCourses, categories, handleEnroll, getCourseProgress,
    searchQuery, setSearchQuery, selectedCategory, setSelectedCategory,
    filterEnrolled, setFilterEnrolled, selectedYearRange, setSelectedYearRange,
  };
}

export type CourseCatalog = ReturnType<typeof useCourseCatalog>;
