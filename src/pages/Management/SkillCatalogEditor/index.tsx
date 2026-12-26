import type React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Library } from 'lucide-react';
import { useSkillCatalog } from './useSkillCatalog';
import { JourneyXp } from './JourneyXp';
import { CatalogFilters } from './CatalogFilters';
import { BnccPanel } from './BnccPanel';
import { SkillForm } from './SkillForm';
import { SkillList } from './SkillList';

const EDITORS = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];

/**
 * Catálogo de habilidades por matéria, editável pela coordenação: código BNCC validado,
 * competências gerais, pré-requisitos (a ordem da trilha é escolha do currículo da escola),
 * nota de domínio e XP da recompensa.
 */
export const SkillCatalogEditor: React.FC = () => {
  const { currentUser } = useAuth();
  const catalog = useSkillCatalog();
  const { missingCode, error, draft } = catalog;

  if (!currentUser || !EDITORS.includes(currentUser.role)) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>Acesso restrito à coordenação e à direção.</div>;
  }

  return (
    <div style={{ maxWidth: 1100 }}>
      <div className="row gap-12 mb-6">
        <Library size={28} color="var(--primary)" />
        <h1 className="m-0 text-main">Catálogo de Habilidades (BNCC)</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginTop: 0, maxWidth: 860 }}>
        As habilidades que os professores avaliam e que dão XP aos heróis. Informe o código oficial da BNCC (ex: EF04MA10)
        e as competências gerais que cada uma mobiliza. A numeração da BNCC não impõe ordem (BNCC, p. 31): os pré-requisitos
        definem a trilha do currículo da escola.
        {missingCode > 0 && <> <strong className="text-warning">{missingCode} habilidade(s) ainda sem código BNCC.</strong></>}
      </p>
      <JourneyXp {...catalog} />
      <CatalogFilters {...catalog} />
      <BnccPanel {...catalog} />

      {error && !draft && <div role="alert" className="card p-12 mb-12 text-danger">{error}</div>}

      {draft && <SkillForm draft={draft} catalog={catalog} />}

      <SkillList {...catalog} />
    </div>
  );
};
