import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { FamilySurvey } from '../../types';
import { defaultFamilySurvey, summarizeSurvey } from '../../engine/SchoolSchedule';
import { Ear, Plus } from 'lucide-react';
import { formatDate } from '../../lib/dates';

const EDITORS = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];

/**
 * Escuta das famílias: a coordenação abre uma pesquisa curta, os responsáveis respondem no
 * Portal da Família e o resultado ajuda a revisar o projeto pedagógico (Res. CNE/CEB nº 7/2025,
 * art. 10, VIII e art. 26; guia de autoavaliação participativa do MEC).
 */
export const FamilyListening: React.FC = () => {
  const { currentUser } = useAuth();
  const { addLog } = useSystem();
  const [surveys, setSurveys] = useState<FamilySurvey[]>(() => db.getFamilySurveys());
  const [responses] = useState(() => db.getFamilySurveyResponses());
  const guardianCount = db.getUsers().filter(u => u.role === 'GUARDIAN').length;

  if (!currentUser || !EDITORS.includes(currentUser.role)) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>Acesso restrito à coordenação e à direção.</div>;
  }

  const refresh = () => setSurveys(db.getFamilySurveys());

  const create = () => {
    const survey = defaultFamilySurvey(currentUser.name);
    db.saveFamilySurvey(survey);
    addLog('Escuta das Famílias', `Pesquisa aberta: ${survey.title}`);
    refresh();
  };

  const toggle = (s: FamilySurvey) => {
    db.saveFamilySurvey({ ...s, open: !s.open });
    addLog('Escuta das Famílias', `Pesquisa ${s.open ? 'encerrada' : 'reaberta'}: ${s.title}`);
    refresh();
  };

  return (
    <div style={{ maxWidth: 1000 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <Ear size={28} color="var(--primary)" />
        <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>Escuta das Famílias</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginTop: 0, maxWidth: 820 }}>
        Pesquisa curta que os responsáveis respondem no Portal da Família. Use o resultado nas reuniões de autoavaliação
        e na revisão do projeto pedagógico. As respostas aparecem aqui sem o nome de quem respondeu.
      </p>

      <button type="button" className="btn btn-primary" onClick={create} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
        <Plus size={15} /> Abrir nova pesquisa
      </button>

      {surveys.length === 0 && <p style={{ color: 'var(--text-tertiary)' }}>Nenhuma pesquisa ainda. Abra a primeira com as perguntas sugeridas.</p>}

      <div style={{ display: 'grid', gap: 14 }}>
        {surveys.map(s => {
          const result = summarizeSurvey(s, responses);
          return (
            <section key={s.id} className="card" style={{ padding: 16 }} aria-label={s.title}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ color: 'var(--text-primary)', fontSize: 16 }}>{s.title}</strong>
                  <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 700, color: s.open ? 'var(--success)' : 'var(--text-tertiary)' }}>{s.open ? 'ABERTA' : 'ENCERRADA'}</span>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                    Aberta em {formatDate(s.createdAt)} por {s.createdByName} · {result.total} de {guardianCount} responsável(is) responderam
                  </div>
                </div>
                <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => toggle(s)}>{s.open ? 'Encerrar' : 'Reabrir'}</button>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 10 }}>
                {result.questions.map(q => (
                  <li key={q.questionId}>
                    <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>{q.text}</div>
                    {q.type === 'SCALE' ? (
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {q.average === null ? 'Sem respostas' : <>Média <strong>{String(q.average).replace('.', ',')}</strong> de 5</>}
                        {q.responses > 0 && <span style={{ color: 'var(--text-tertiary)' }}> · {q.distribution.map((n, k) => `${k + 1}★ ${n}`).join(' · ')}</span>}
                      </div>
                    ) : q.texts.length === 0 ? (
                      <div style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Sem comentários</div>
                    ) : (
                      <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--text-secondary)' }}>
                        {q.texts.map((t, k) => <li key={k}>"{t}"</li>)}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
};
