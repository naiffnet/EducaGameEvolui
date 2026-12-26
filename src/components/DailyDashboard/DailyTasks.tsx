import { useState, type ReactNode } from 'react';
import type { RpgCharacter, DailyTask } from '../../types';
import { Target, Calendar, Sparkles, Clock, CheckCircle2, Gift, Loader2 } from 'lucide-react';

const XP_LOGIN_BONUS_BASE = 10;

const DAILY_TASKS: (DailyTask & { icon: ReactNode })[] = [
  { id: 'watch_lesson', label: 'Assistir a uma aula (10+ min)', xp: 30, icon: <Clock size={16} />, activity: 'lesson_watched' },
  { id: 'complete_lesson', label: 'Completar uma aula', xp: 50, icon: <CheckCircle2 size={16} />, activity: 'lesson_completed' },
  { id: 'do_exercise', label: 'Fazer um exercício', xp: 75, icon: <Target size={16} />, activity: 'exercise_passed' },
  { id: 'login', label: 'Login diário', xp: XP_LOGIN_BONUS_BASE, icon: <Gift size={16} />, activity: 'daily_login' },
];

interface DailyTasksProps {
  character: RpgCharacter;
  onCompleteTask?: (taskId: string) => void;
}

/** Lista de tarefas do dia */
export function DailyTasks({ character, onCompleteTask }: DailyTasksProps) {
  const [completingTask, setCompletingTask] = useState<string | null>(null);
  const completedToday = character.dailyProgress.dailyTasksCompleted || [];
  const allDone = DAILY_TASKS.length > 0 && DAILY_TASKS.every(t => completedToday.includes(t.id));

  return (
    <div style={{ marginBottom: '20px' }}>
      <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Calendar size={16} /> Tarefas Diárias
      </h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {DAILY_TASKS.map(task => {
          const done = completedToday.includes(task.id);
          const isCompleting = completingTask === task.id;
          const xpValue = task.id === 'login'
            ? XP_LOGIN_BONUS_BASE + character.dailyProgress.currentStreak * 2
            : task.xp;
          return (
            <div
              key={task.id}
              onClick={() => {
                if (!done && !isCompleting && onCompleteTask) {
                  setCompletingTask(task.id);
                  setTimeout(() => setCompletingTask(null), 800);
                  onCompleteTask(task.id);
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: done ? 'rgba(57, 219, 128, 0.1)' : isCompleting ? 'rgba(94, 58, 238, 0.1)' : 'var(--bg-primary)',
                border: `1px solid ${done ? 'var(--accent-green)' : isCompleting ? 'var(--primary)' : 'var(--border)'}`,
                opacity: done ? 0.8 : 1,
                cursor: done ? 'default' : 'pointer',
                transition: 'all 0.2s ease',
                userSelect: 'none',
              }}
              role="button"
              tabIndex={done ? -1 : 0}
              aria-disabled={done}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !done && onCompleteTask) {
                  setCompletingTask(task.id);
                  setTimeout(() => setCompletingTask(null), 800);
                  onCompleteTask(task.id);
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '22px', height: '22px', borderRadius: '50%',
                  backgroundColor: done ? 'var(--accent-green)' : 'var(--bg-tertiary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: done ? '#fff' : 'var(--text-tertiary)',
                  fontSize: '0.75rem', fontWeight: 'bold',
                  transition: 'all 0.2s',
                }}>
                  {done ? '✓' : task.icon}
                </div>
                <span style={{ fontSize: '0.85rem', fontWeight: done ? '500' : '600', color: done ? 'var(--accent-green)' : 'var(--text-primary)' }}>
                  {task.label}
                </span>
              </div>
              {!done && !isCompleting && (
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                  +{xpValue} XP
                </span>
              )}
              {isCompleting && (
                <Loader2 size={16} style={{ color: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
              )}
            </div>
          );
        })}
      </div>
      {allDone && (
        <div style={{
          marginTop: '12px',
          padding: '10px',
          backgroundColor: 'rgba(57, 219, 128, 0.15)',
          borderRadius: 'var(--radius-md)',
          textAlign: 'center',
          fontWeight: '800',
          fontSize: '0.85rem',
          color: 'var(--accent-green)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
        }}>
          <Sparkles size={18} /> Todas as tarefas de hoje concluídas!
        </div>
      )}
    </div>
  );
}
