import { useState } from 'react';
import { Coins, Flame } from 'lucide-react';
import { db } from '../../db/database';
import type { StudyTool, SubjectSkill } from '../../types';
import { TOOL_COST } from '../../engine/ShopCatalog';
import { SUBJECT_OBJECTS, toolQuestions, toolSkills } from '../../engine/StudyTools';
import { toolImage } from '../../engine/SymbolArt';
import { ItemImage } from '../HeroFigure';
import { SUBJECTS } from '../../engine/SkillMasteryEngine';
import { ToolQuiz } from './ToolQuiz';
import type { ShopPanelProps } from './index';

/** Ferramentas de estudo: cada uma é de uma habilidade e acende com as perguntas dela */
export function ToolsPanel({ user, onChange }: ShopPanelProps) {
  const [lighting, setLighting] = useState<StudyTool | null>(null);
  const [skills] = useState(() => db.getSubjectSkills());
  const questions = db.getTrainingQuestions();
  const { tools = [], coins } = db.getUserInventory(user.id);
  const forSale = toolSkills(user, questions, skills).filter(s => !tools.some(t => t.skillId === s.id));
  const skillOf = (id: string) => skills.find(s => s.id === id);

  if (lighting) {
    const skill = skillOf(lighting.skillId);
    return (
      <ToolQuiz
        questions={toolQuestions(lighting.skillId, questions)} skillTitle={skill?.title} onCancel={() => setLighting(null)}
        onDone={() => { db.lightTool(user.id, lighting.id); setLighting(null); onChange('A ferramenta acendeu! Você praticou esta habilidade.'); }}
      />
    );
  }

  const buy = (skill: SubjectSkill) => {
    if (db.buyTool(user.id, skill.id)) onChange(`${SUBJECT_OBJECTS[skill.subject].tool} agora é sua. Responda às perguntas para acendê-la.`);
  };

  return (
    <div className="stack gap-20">
      <p className="fs-lg text-soft m-0">Cada ferramenta é de uma habilidade da sua turma. Ela vem apagada e acende quando você acerta as perguntas. Errou? Leia a explicação e tente de novo.</p>
      <section aria-labelledby="my-tools">
        <h2 id="my-tools" className="fs-18 text-main mt-0 mb-10">Minhas ferramentas</h2>
        {tools.length === 0 && <p className="fs-md text-soft m-0">Você ainda não tem ferramentas.</p>}
        <ul className="shop-grid">
          {tools.map(tool => {
            const skill = skillOf(tool.skillId);
            const ready = toolQuestions(tool.skillId, questions).length > 0;
            return (
              <li key={tool.id} className={`card p-16 stack gap-10${tool.litAt ? ' shop-worn' : ''}`}>
                <ToolInfo skill={skill} dim={!tool.litAt} />
                {tool.litAt
                  ? <strong className="row gap-6 fs-md text-success"><Flame size={16} /> Acesa</strong>
                  : <button type="button" className="btn btn-primary w-full" disabled={!ready} onClick={() => setLighting(tool)}>{ready ? 'Acender com perguntas' : 'Aguardando perguntas do professor'}</button>}
              </li>
            );
          })}
        </ul>
      </section>
      <section aria-labelledby="tools-for-sale">
        <h2 id="tools-for-sale" className="fs-18 text-main mt-0 mb-10">Para comprar</h2>
        {forSale.length === 0 && <p className="fs-md text-soft m-0">Novas ferramentas aparecem quando seus professores publicam perguntas de treino.</p>}
        <ul className="shop-grid">
          {forSale.map(skill => (
            <li key={skill.id} className="card p-16 stack gap-10">
              <ToolInfo skill={skill} />
              <button type="button" className="btn btn-primary w-full row justify-center gap-6" disabled={coins < TOOL_COST} onClick={() => buy(skill)}><Coins size={15} /> {coins < TOOL_COST ? `Faltam ${TOOL_COST - coins} moedas` : `Comprar por ${TOOL_COST}`}</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Nome da ferramenta e a habilidade que ela pratica */
function ToolInfo({ skill, dim }: { skill?: SubjectSkill; dim?: boolean }) {
  if (!skill) return <strong className="flex-1 fs-lg text-main">Ferramenta de uma habilidade que saiu do catálogo</strong>;
  const object = SUBJECT_OBJECTS[skill.subject];
  return (
    <div className="flex-1">
      <div className="mb-8" style={dim ? { filter: 'grayscale(1)', opacity: 0.6 } : undefined}><ItemImage id={toolImage(skill.subject)} size={96} /></div>
      <strong className="block fs-lg text-main">{object.tool}</strong>
      <span className="block fs-md text-soft">{skill.title}</span>
      <span className="fs-sm text-soft">{SUBJECTS[skill.subject].label}{skill.bnccCode && ` · ${skill.bnccCode}`}</span>
    </div>
  );
}
