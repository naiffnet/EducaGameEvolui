import React, { useState } from 'react';
import { db } from '../db/database';
import type { FamilySurvey, User } from '../types';
import { Ear, ShieldCheck } from 'lucide-react';
import { formatDate } from '../lib/dates';

const card: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 10 };
const title: React.CSSProperties = { fontSize: '1.05rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' };

/**
 * Autorização do responsável para o tratamento dos dados do aluno (LGPD, art. 14 §1º: dados de
 * crianças e adolescentes, com consentimento específico de um dos pais ou responsável).
 */
export const PrivacyConsentCard: React.FC<{ guardian: User; student: User }> = ({ guardian, student }) => {
  const [version, setVersion] = useState(0);
  const link = db.getGuardianLinks().find(l => l.guardianUserId === guardian.id && l.studentUserId === student.id);
  void version;
  if (!link) return null;
  const firstName = student.name.split(' ')[0];

  const set = (consent: boolean) => {
    db.setGuardianConsent(guardian.id, student.id, consent);
    db.addLog(guardian.id, guardian.name, guardian.role, consent ? 'Consentimento LGPD' : 'Consentimento LGPD revogado', `Dados de ${student.name}.`, consent ? 'success' : 'warning');
    setVersion(v => v + 1);
  };

  if (link.privacyConsentAt) {
    return (
      <p style={{ fontSize: 12, color: 'var(--text-tertiary)', margin: 0 }}>
        <ShieldCheck size={12} aria-hidden="true" /> Você autorizou o uso dos dados de {firstName} na plataforma em {formatDate(link.privacyConsentAt)}.{' '}
        <button type="button" onClick={() => set(false)} style={{ all: 'unset', cursor: 'pointer', textDecoration: 'underline' }}>Revogar</button>
      </p>
    );
  }

  return (
    <section className="card" style={{ ...card, borderLeft: '4px solid var(--primary)' }} aria-labelledby="consent-title">
      <h3 id="consent-title" style={title}><ShieldCheck size={18} style={{ color: 'var(--primary)' }} /> Uso dos dados de {firstName}</h3>
      <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
        A escola usa nesta plataforma o nome, a turma, as notas, a frequência e as atividades de {firstName} para acompanhar a
        aprendizagem e o herói do jogo. Os dados ficam só com a escola, não são vendidos nem usados para propaganda, e você
        pode pedir para ver, corrigir ou apagar o que não for obrigatório guardar (Lei Geral de Proteção de Dados).
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn btn-primary" onClick={() => set(true)}>Autorizo</button>
      </div>
    </section>
  );
};

/** Pesquisa aberta pela coordenação que este responsável ainda não respondeu */
export const FamilySurveyCard: React.FC<{ guardian: User }> = ({ guardian }) => {
  const [done, setDone] = useState<string | null>(null);
  const responses = db.getFamilySurveyResponses();
  const pending: FamilySurvey | undefined = db.getFamilySurveys().find(s => s.open && !responses.some(r => r.surveyId === s.id && r.guardianId === guardian.id));
  const [answers, setAnswers] = useState<Record<string, number | string>>({});

  if (done) {
    return <section className="card" role="status" style={card}><strong style={{ color: 'var(--success)' }}>Obrigado! Sua resposta foi enviada à escola.</strong></section>;
  }
  if (!pending) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    db.submitFamilySurveyResponse(pending.id, guardian.id, answers);
    setDone(pending.id);
  };

  return (
    <section className="card" style={card} aria-labelledby="survey-title">
      <h3 id="survey-title" style={title}><Ear size={18} style={{ color: 'var(--primary)' }} /> {pending.title}</h3>
      {pending.description && <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>{pending.description}</p>}
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {pending.questions.map(q => (
          q.type === 'SCALE' ? (
            <fieldset key={q.id} style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 6 }}>{q.text}</legend>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <label key={n} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, padding: '4px 10px', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer', background: answers[q.id] === n ? 'var(--primary-glow)' : 'transparent' }}>
                    <input type="radio" name={q.id} value={n} checked={answers[q.id] === n} onChange={() => setAnswers({ ...answers, [q.id]: n })} />
                    {n}{n === 1 ? ' (pouco)' : n === 5 ? ' (muito)' : ''}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <label key={q.id} style={{ fontSize: 14, color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {q.text}
              <textarea rows={2} value={(answers[q.id] as string) ?? ''} onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}
                style={{ padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', resize: 'vertical' }} />
            </label>
          )
        ))}
        <div><button type="submit" className="btn btn-primary" disabled={Object.keys(answers).length === 0}>Enviar respostas</button></div>
      </form>
    </section>
  );
};
