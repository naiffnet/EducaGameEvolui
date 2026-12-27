import { Gem } from 'lucide-react';
import { db } from '../../db/database';
import { buildSubjectProgress, parseSchoolYear } from '../../engine/SkillMasteryEngine';
import { relicsOf } from '../../engine/StudyTools';
import type { ShopPanelProps } from './index';

/** Relíquias: não se compram. Mostram o que o professor já confirmou que o aluno aprendeu neste ano */
export function RelicsPanel({ user }: ShopPanelProps) {
  const year = parseSchoolYear(user.schoolClass);
  const relics = year ? relicsOf(buildSubjectProgress(db.getSubjectSkills(), db.getSkillAssessments(), user.id, year)) : [];
  return (
    <section aria-label="Relíquias">
      <p className="fs-lg text-soft mt-0 mb-16">Relíquias não se compram nem se trocam. Você ganha uma parte quando seu professor confirma que você dominou uma habilidade. Quem domina a matéria inteira do ano recebe a <strong className="text-main">Pedra do Saber</strong>.</p>
      {relics.length === 0 && <p className="fs-lg text-main m-0">Sua primeira relíquia aparece aqui quando você dominar uma habilidade.</p>}
      <ul className="shop-grid">
        {relics.map(r => (
          <li key={r.subject} className={`card p-16${r.stone ? ' shop-worn' : ''}`}>
            <span aria-hidden="true" className="shop-emoji">{r.emoji}</span>
            <strong className="block fs-lg text-main">{r.name}</strong>
            <span className="block fs-sm text-soft mb-8">{r.label}</span>
            <ul className="fs-md text-soft mt-0 mb-10" style={{ paddingLeft: 18 }}>{r.skills.map(s => <li key={s.id}>{s.title}</li>)}</ul>
            <span className={`row gap-6 fs-md bold ${r.stone ? 'text-success' : 'text-main'}`}><Gem size={16} className="no-shrink" /> {r.stone ? 'Pedra do Saber conquistada!' : `${r.missing === 1 ? 'Falta 1 habilidade' : `Faltam ${r.missing} habilidades`} para a Pedra do Saber`}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
