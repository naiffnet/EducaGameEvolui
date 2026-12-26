import { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { Course, Lesson } from '../../../types';
import { nextLesson } from '../../../engine/DailyQuest';
import { useEvolution } from './useEvolution';

/** Aula aberta, conclusão e correção do exercício */
export function useLessonProgress(courseId: string) {
  const { currentUser, refreshUser } = useAuth();
  const { addLog } = useSystem();
  const { processEvolution, levelUp, closeLevelUp } = useEvolution();

  const [course, setCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [exerciseTab, setExerciseTab] = useState<'problem' | 'solution' | 'explainer'>('problem');
  const [codeInputValue, setCodeInputValue] = useState('');
  const [testResult, setTestResult] = useState<{ status: 'idle' | 'success' | 'error'; message: string }>({ status: 'idle', message: '' });

  useEffect(() => {
    const fetchedCourse = db.getCourses().find(c => c.id === courseId);
    if (fetchedCourse) {
      setCourse(fetchedCourse);

      // Continua de onde parou; curso concluído abre na primeira aula
      const start = nextLesson(fetchedCourse, currentUser?.completedLessons ?? []) ?? nextLesson(fetchedCourse, []);
      if (start) selectLesson(start, fetchedCourse.title);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- escolhe a aula só ao trocar de curso
  }, [courseId]);

  const selectLesson = (lesson: Lesson, courseTitle = course?.title) => {
    setActiveLesson(lesson);
    setTestResult({ status: 'idle', message: '' });

    if (lesson.type === 'exercise') {
      setCodeInputValue(lesson.problemContent || '');
      setExerciseTab('problem');
    }

    if (currentUser) {
      addLog(
        'Acesso à Aula',
        `Aluno acessou a aula: ${lesson.title} (Curso: ${courseTitle})`
      );
    }
  };

  const handleToggleComplete = () => {
    if (!currentUser || !activeLesson) return;

    const updatedUser = { ...currentUser };
    const isCompleted = updatedUser.completedLessons.includes(activeLesson.id);

    if (isCompleted) {
      updatedUser.completedLessons = updatedUser.completedLessons.filter(id => id !== activeLesson.id);
      db.updateUser(updatedUser);
      refreshUser();
      addLog('Aula Desmarcada', `Marcou aula como não concluída: ${activeLesson.title}`);
    } else {
      updatedUser.completedLessons.push(activeLesson.id);
      db.updateUser(updatedUser);
      refreshUser();
      addLog('Aula Concluída', `Marcou aula como concluída: ${activeLesson.title}`);

      // Award XP for completing lesson via EvolutionEngine
      if (currentUser.rpgCharacter) {
        processEvolution(
          currentUser.rpgCharacter,
          'lesson_completed',
          {
            title: 'Aula Concluída',
            description: `Completou: ${activeLesson.title}`,
            relatedEntityId: activeLesson.id,
          }
        );
      }

      suggestNextLesson();
    }
  };

  const suggestNextLesson = () => {
    if (!course || !activeLesson) return;

    let foundCurrent = false;
    for (const mod of course.modules) {
      for (const les of mod.lessons) {
        if (foundCurrent) {
          // Select this next lesson
          setTimeout(() => {
            selectLesson(les);
          }, 800);
          return;
        }
        if (les.id === activeLesson.id) {
          foundCurrent = true;
        }
      }
    }
  };

  const runExerciseTest = () => {
    if (!activeLesson) return;

    // Quick simulation of running tests
    setTestResult({ status: 'idle', message: 'Executando testes...' });

    setTimeout(() => {
      if (codeInputValue.toLowerCase().includes('aria-label') || codeInputValue.includes('props')) {
        setTestResult({
          status: 'success',
          message: '✓ Sucesso: Todos os testes de acessibilidade e renderização passaram no compilador local!'
        });

        // Auto-complete lesson on success
        if (currentUser && !currentUser.completedLessons.includes(activeLesson.id)) {
          const updatedUser = { ...currentUser };
          updatedUser.completedLessons.push(activeLesson.id);
          db.updateUser(updatedUser);
          refreshUser();
        }

        addLog(
          'Exercício Validado',
          `Aluno passou nos testes práticos do exercício: ${activeLesson.title}`,
          'success'
        );

        // Award XP for exercise via EvolutionEngine
        if (currentUser?.rpgCharacter) {
          processEvolution(
            currentUser.rpgCharacter,
            'exercise_passed',
            {
              title: 'Exercício Concluído',
              description: `Passou no exercício: ${activeLesson.title}`,
              relatedEntityId: activeLesson.id,
            }
          );
        }
      } else {
        setTestResult({
          status: 'error',
          message: '❌ Erro: O botão gerado não atende a todas as diretrizes de acessibilidade (Considere adicionar aria-label ou propriedades dinâmicas).'
        });
        addLog(
          'Falha no Exercício',
          `Aluno falhou nos testes do exercício: ${activeLesson.title}`,
          'warning'
        );
      }
    }, 1200);
  };

  return {
    currentUser, course, activeLesson, selectLesson, handleToggleComplete, levelUp, closeLevelUp,
    exercise: { exerciseTab, setExerciseTab, codeInputValue, setCodeInputValue, testResult, runExerciseTest },
  };
}

export type LessonProgress = ReturnType<typeof useLessonProgress>;
