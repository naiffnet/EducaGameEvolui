import { useState } from 'react';
import { CheckCircle2, Dumbbell, RotateCcw } from 'lucide-react';
import type { TabId } from '../../config/tabs';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { User } from '../../types';
import { countStudyDay } from '../../engine/EvolutionEngine';
import { buildTraining, nextTrainingDay } from '../../engine/HeroTraining';
import { parseSchoolYear } from '../../engine/SkillMasteryEngine';
import { formatDate } from '../../lib/dates';
import { ReadAloud } from '../../components/ReadAloud';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { StudentGate } from './StudentGate';

/** Treino do Herói: revisão rápida, sem nota, com a explicação logo depois da resposta */
export function Training({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const { currentUser } = useAuth();
  return <StudentGate>{currentUser && <TrainingSession user={currentUser} onBack={() => onNavigate('adventure')} />}</StudentGate>;
}

function TrainingSession({ user, onBack }: { user: User; onBack: () => void }) {
  const { refreshUser } = useAuth();
  const { config } = useSystem();
  const [skills] = useState(() => db.getSubjectSkills());
  // As perguntas de hoje ficam fixas: responder não muda a lista no meio do treino
  const [questions] = useState(() => buildTraining(user, db.getTrainingQuestions(), skills, db.getTrainingRecords()));
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const question = questions[index];

  const answer = (option: number) => {
    if (chosen !== null) return;
    const correct = option === question.answer;
    setChosen(option);
    if (correct) setHits(h => h + 1);
    db.recordTrainingAnswer(user.id, question.id, correct);
    if (index === questions.length - 1 && user.rpgCharacter) {
      db.updateUser({ ...user, rpgCharacter: countStudyDay(user.rpgCharacter, parseSchoolYear(user.schoolClass), config.studyGoal) });
      refreshUser();
    }
  };
  const next = () => { setIndex(i => i + 1); setChosen(null); };

  if (!question) {
    const nextDay = nextTrainingDay(user, db.getTrainingQuestions(), skills, db.getTrainingRecords());
    return (
      <div className="adventure stack gap-16">
        <h1 className="fs-20 text-main m-0">Treino do Herói</h1>
        <section className="evolution-card p-20 text-center" role="status">
          <CheckCircle2 size={36} className="text-success" style={{ margin: '0 auto' }} />
          <h2 className="fs-18 text-main mt-8 mb-4">{questions.length ? 'Treino feito!' : 'Nada para treinar hoje'}</h2>
          <p className="fs-lg text-soft mt-0 mb-12">
            {questions.length > 0 && `Você acertou ${hits} de ${questions.length}. O que errou volta amanhã, para tentar de novo. Hoje já conta como dia de estudo. `}
            {nextDay ? `Próximo treino: ${formatDate(nextDay)}.` : 'Novas perguntas aparecem quando seus professores as publicarem.'}
          </p>
          <button type="button" className="btn btn-primary" onClick={onBack}>Voltar para a Aventura</button>
        </section>
      </div>
    );
  }

  const correct = chosen === question.answer;
  return (
    <div className="adventure stack gap-16">
      <h1 className="row gap-8 fs-20 text-main m-0"><Dumbbell size={22} className="text-brand" /> Treino do Herói</h1>
      <div>
        <div className="flex justify-between gap-8 fs-sm text-soft mb-6">
          <span>Pergunta {index + 1} de {questions.length}</span><span>Não vale nota</span>
        </div>
        <ProgressBar percent={Math.round((index / questions.length) * 100)} height={8} label="Andamento do treino" />
      </div>
      <section className="evolution-card p-20" aria-labelledby="training-question">
        <span className="fs-xs bold text-soft">{skills.find(s => s.id === question.skillId)?.title}</span>
        <h2 id="training-question" className="fs-18 text-main mt-6 mb-10">{question.prompt}</h2>
        <div className="mb-14"><ReadAloud text={chosen === null ? [question.prompt, ...question.options.map((o, i) => `Alternativa ${i + 1}: ${o}`)].join('. ') : question.explanation} label={chosen === null ? 'Ouvir' : 'Ouvir a explicação'} /></div>
        <div className="stack gap-8">
          {question.options.map((option, i) => (
            <button
              key={i} type="button" disabled={chosen !== null} onClick={() => answer(i)}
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
              {correct ? <><CheckCircle2 size={20} className="text-success" /> Isso mesmo!</> : <><RotateCcw size={20} className="text-brand" /> Quase! Essa volta amanhã.</>}
            </p>
            <p className="fs-lg text-soft mt-0 mb-16">{question.explanation}</p>
            <button type="button" className="btn btn-primary w-full quest-action" onClick={next} autoFocus>{index === questions.length - 1 ? 'Terminar' : 'Próxima'}</button>
          </div>
        )}
      </section>
    </div>
  );
}
