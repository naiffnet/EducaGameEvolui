import { CheckCircle2, RotateCcw } from 'lucide-react';
import type { TrainingQuestion } from '../types';
import { ReadAloud } from './ReadAloud';

interface QuestionCardProps {
  question: TrainingQuestion;
  skillTitle?: string;
  /** Alternativa escolhida; null enquanto não respondeu */
  chosen: number | null;
  onAnswer: (option: number) => void;
  onNext: () => void;
  nextLabel: string;
  /** O que dizer a quem errou */
  missedText: string;
}

/** Pergunta de treino, com a explicação logo depois da resposta */
export function QuestionCard({ question, skillTitle, chosen, onAnswer, onNext, nextLabel, missedText }: QuestionCardProps) {
  const correct = chosen === question.answer;
  return (
    <section className="evolution-card p-20" aria-labelledby="training-question">
      <span className="fs-xs bold text-soft">{skillTitle}</span>
      <h2 id="training-question" className="fs-18 text-main mt-6 mb-10">{question.prompt}</h2>
      <div className="mb-14"><ReadAloud text={chosen === null ? [question.prompt, ...question.options.map((o, i) => `Alternativa ${i + 1}: ${o}`)].join('. ') : question.explanation} label={chosen === null ? 'Ouvir' : 'Ouvir a explicação'} /></div>
      <div className="stack gap-8">
        {question.options.map((option, i) => (
          <button
            key={i} type="button" disabled={chosen !== null} onClick={() => onAnswer(i)}
            className={`path-option training-option${chosen !== null && i === question.answer ? ' right' : ''}${chosen === i && !correct ? ' missed' : ''}`}
          >
            <span className="flex-1">{option}</span>
            {chosen !== null && i === question.answer && <strong className="fs-sm">Certa</strong>}
            {chosen === i && !correct && <strong className="fs-sm">Sua resposta</strong>}
          </button>
        ))}
      </div>
      {chosen !== null && (
        <div role="status" className="mt-16">
          <p className="row gap-8 fs-16 bold text-main mt-0 mb-6">
            {correct ? <><CheckCircle2 size={20} className="text-success" /> Isso mesmo!</> : <><RotateCcw size={20} className="text-brand" /> {missedText}</>}
          </p>
          <p className="fs-lg text-soft mt-0 mb-16">{question.explanation}</p>
          <button type="button" className="btn btn-primary w-full quest-action" onClick={onNext} autoFocus>{nextLabel}</button>
        </div>
      )}
    </section>
  );
}
