import { getSchoolYearInfo } from '../../../engine/SkillMasteryEngine';
import { skillXpForYear } from '../../../engine/HeroJourney';
import type { SkillCatalog } from './useSkillCatalog';

/** XP por habilidade no ano e pendências do catálogo */
export function JourneyXp({ year, offJourneyXp, applyJourneyXp, suggestedCount }: SkillCatalog) {
  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 14 }}>
      <span>
        XP por habilidade no {getSchoolYearInfo(year).label}: <strong className="text-main">{skillXpForYear(year)} XP</strong> (jornada de 20 níveis, do 1º ano à 3ª série).
      </span>
      {offJourneyXp.length > 0 && (
        <button type="button" className="btn btn-secondary btn-xs" onClick={applyJourneyXp}>
          Aplicar o XP da jornada a {offJourneyXp.length} habilidade(s)
        </button>
      )}
      {suggestedCount > 0 && (
        <span className="text-warning">{suggestedCount} habilidade(s) com competências sugeridas automaticamente, a conferir.</span>
      )}
    </div>
  );
}
