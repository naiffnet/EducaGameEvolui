import type { TrainingQuestion } from '../types';

const letter = (i: number) => String.fromCharCode(97 + i);

/** Treino em papel, com as respostas numa folha separada para o professor */
export function PaperTraining({ questions, title, schoolName }: { questions: TrainingQuestion[]; title: string; schoolName: string }) {
  return (
    <>
      <section className="print-page">
        <div className="print-school">{schoolName}</div>
        <div className="print-fields"><span>Nome:</span><span>Turma:</span><span>Data:</span></div>
        <h1>Treino do Herói: {title}</h1>
        <p>Não vale nota. Responda sem consultar e depois confira com a turma.</p>
        {questions.map((q, n) => (
          <div key={q.id} className="print-question">
            <strong>{n + 1}. {q.prompt}</strong>
            {q.options.map((o, i) => <div key={i}>({letter(i)}) {o}</div>)}
          </div>
        ))}
      </section>
      <section className="print-page">
        <h1>Respostas do treino: {title}</h1>
        {questions.map((q, n) => <p key={q.id}><strong>{n + 1}. ({letter(q.answer)}) {q.options[q.answer]}</strong><br />{q.explanation}</p>)}
      </section>
    </>
  );
}
