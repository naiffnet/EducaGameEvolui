import { useState } from 'react';
import type { TrainingQuestion } from '../../types';
import { QuestionCard } from '../QuestionCard';

interface ToolQuizProps {
  questions: TrainingQuestion[];
  skillTitle?: string;
  onDone: () => void;
  onCancel: () => void;
}

/** Perguntas para acender a ferramenta. A que o aluno errou volta para o fim da fila, até ele acertar */
export function ToolQuiz({ questions, skillTitle, onDone, onCancel }: ToolQuizProps) {
  const [queue, setQueue] = useState(questions);
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const question = queue[0];

  const next = () => {
    const rest = queue.slice(1);
    const left = chosen === question.answer ? rest : [...rest, question];
    if (left.length === 0) { onDone(); return; }
    setQueue(left);
    setStep(s => s + 1);
    setChosen(null);
  };

  return (
    <div className="stack gap-12" style={{ maxWidth: 760 }}>
      <div className="flex justify-between items-center gap-8 fs-md text-soft">
        <span>{queue.length === 1 ? 'Falta 1 pergunta' : `Faltam ${queue.length} perguntas`} · não vale nota</span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>Deixar para depois</button>
      </div>
      <QuestionCard
        key={step} question={question} skillTitle={skillTitle} chosen={chosen} onAnswer={option => chosen === null && setChosen(option)} onNext={next}
        nextLabel={queue.length === 1 && chosen === question.answer ? 'Acender a ferramenta' : 'Próxima'} missedText="Quase! Leia a explicação: ela volta daqui a pouco."
      />
    </div>
  );
}
