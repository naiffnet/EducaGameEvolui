import type { Lesson } from '../../../types';
import { Code, CheckCircle, HelpCircle } from 'lucide-react';
import type { LessonProgress } from './useLessonProgress';

const TABS = [
  { id: 'problem', label: 'Enunciado', icon: Code },
  { id: 'solution', label: 'Gabarito / Solução', icon: CheckCircle },
  { id: 'explainer', label: 'Explicação Teórica', icon: HelpCircle },
] as const;

/** Exercício prático: enunciado com editor, gabarito e explicação */
export function ExercisePanel({ lesson, exercise }: { lesson: Lesson; exercise: LessonProgress['exercise'] }) {
  const { exerciseTab, setExerciseTab, codeInputValue, setCodeInputValue, testResult, runExerciseTest } = exercise;
  return (
    <div style={{ marginBottom: '20px' }}>
      {/* Exercise Tabs */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--border)',
          marginBottom: '16px',
          gap: '4px'
        }}
        role="tablist"
        aria-label="Abas do Exercício"
      >
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={exerciseTab === id}
            aria-controls={`panel-${id}`}
            id={`tab-${id}`}
            onClick={() => setExerciseTab(id)}
            style={{
              padding: '12px 18px',
              backgroundColor: 'transparent',
              border: 'none',
              borderBottom: exerciseTab === id ? '3px solid var(--primary)' : '3px solid transparent',
              color: exerciseTab === id ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            <Icon size={16} style={{ marginRight: '6px', display: 'inline' }} /> {label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div style={{ minHeight: '260px' }}>
        {exerciseTab === 'problem' && (
          <div id="panel-problem" role="tabpanel" aria-labelledby="tab-problem">
            <p style={{ marginBottom: '16px', fontSize: '0.95rem' }}>{lesson.content}</p>

            <div className="form-group">
              <label htmlFor="code-textarea" className="form-label">Editor de Código:</label>
              <textarea
                id="code-textarea"
                className="form-input"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  height: '180px',
                  backgroundColor: 'var(--bg-tertiary)',
                  color: 'var(--text-primary)',
                  resize: 'vertical'
                }}
                value={codeInputValue}
                onChange={(e) => setCodeInputValue(e.target.value)}
              />
            </div>

            <button
              className="btn btn-primary"
              onClick={runExerciseTest}
              disabled={testResult.message === 'Executando testes...'}
              style={{ marginTop: '8px' }}
            >
              Verificar Resposta
            </button>
          </div>
        )}

        {exerciseTab === 'solution' && (
          <div id="panel-solution" role="tabpanel" aria-labelledby="tab-solution">
            <p style={{ marginBottom: '12px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              Veja abaixo a implementação de referência recomendada para passar nas validações:
            </p>
            <pre
              style={{
                padding: '16px',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                overflowX: 'auto',
                fontSize: '0.85rem',
                fontFamily: 'var(--font-mono)'
              }}
            >
              <code>{lesson.solutionContent}</code>
            </pre>
          </div>
        )}

        {exerciseTab === 'explainer' && (
          <div id="panel-explainer" role="tabpanel" aria-labelledby="tab-explainer">
            <div
              style={{
                padding: '16px',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.95rem',
                color: 'var(--text-secondary)'
              }}
            >
              <h4 style={{ color: 'var(--primary)', marginBottom: '8px' }}>Foco em Acessibilidade</h4>
              <p style={{ whiteSpace: 'pre-line' }}>{lesson.explainerContent}</p>
            </div>
          </div>
        )}
      </div>

      {/* Test Results Message banner */}
      {testResult.message && (
        <div
          style={{
            marginTop: '20px',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: testResult.status === 'success' ? 'var(--success-glow)' : testResult.status === 'error' ? 'var(--danger-glow)' : 'var(--bg-tertiary)',
            border: `1px solid ${testResult.status === 'success' ? 'var(--success)' : testResult.status === 'error' ? 'var(--danger)' : 'var(--border)'}`,
            color: testResult.status === 'success' ? 'var(--success)' : testResult.status === 'error' ? 'var(--danger)' : 'var(--text-secondary)',
            fontSize: '0.9rem',
            fontWeight: '600'
          }}
          role="alert"
        >
          {testResult.message}
        </div>
      )}
    </div>
  );
}
