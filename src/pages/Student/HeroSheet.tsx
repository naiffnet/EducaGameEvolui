import type React from 'react';
import { Backpack, BookHeart, Dumbbell, Eye, Lightbulb, Palette, Sparkles, Trophy, Wand2 } from 'lucide-react';
import type { TabId } from '../../config/tabs';
import { canOpenTab } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import { RARITY_LABELS, type RpgAttribute, type RpgCharacter, type User } from '../../types';
import { getRemainingMilestones } from '../../engine/EvolutionEngine';
import { journeyTier } from '../../engine/HeroJourney';
import { ATTRIBUTE_LABELS, SUBJECTS, parseSchoolYear, getSchoolYearInfo } from '../../engine/SkillMasteryEngine';
import { formatDate } from '../../lib/dates';
import { HeroHud } from '../../components/HeroHud';
import { ObservationList } from '../../components/ObservationList';
import { StudentGate } from './StudentGate';

const ATTRIBUTES: { id: RpgAttribute; icon: typeof Dumbbell }[] = [
  { id: 'strength', icon: Dumbbell }, { id: 'intelligence', icon: Lightbulb }, { id: 'dexterity', icon: Wand2 },
];

const RECENT_MILESTONES = 5;
const RECENT_OBSERVATIONS = 3;

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="evolution-card p-20">
      <h2 className="row gap-8 fs-18 text-main mt-0 mb-12">{icon} {title}</h2>
      {children}
    </section>
  );
}

/** Ficha do personagem: tudo o que o aluno construiu com o herói, em uma tela só */
export function HeroSheet({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const { currentUser } = useAuth();
  return (
    <StudentGate>
      {currentUser?.rpgCharacter && <Sheet user={currentUser} hero={currentUser.rpgCharacter} onNavigate={onNavigate} />}
    </StudentGate>
  );
}

function Sheet({ user, hero, onNavigate }: { user: User; hero: RpgCharacter; onNavigate: (tab: TabId) => void }) {
  const { config } = useSystem();
  const opens = (tab: TabId) => canOpenTab(user, config.enabledModules, tab);
  const schoolYear = parseSchoolYear(user.schoolClass);
  const stage = schoolYear && getSchoolYearInfo(schoolYear).stage;
  const journey = journeyTier(hero.level);
  const remaining = getRemainingMilestones(hero);
  const inventory = db.getUserInventory(user.id);
  const items = db.getInventoryItems().filter(i => inventory.ownedItemIds.includes(i.id));
  const journalPages = db.getJournalEntries().filter(e => e.studentId === user.id).length;
  const observations = db.getObservationsOf(user.id).slice(0, RECENT_OBSERVATIONS);
  const recent = [...hero.milestones].sort((a, b) => b.achievedAt.localeCompare(a.achievedAt)).slice(0, RECENT_MILESTONES);

  /** Disciplinas da etapa do aluno que fazem o atributo crescer */
  const subjectsOf = (attribute: RpgAttribute) =>
    Object.values(SUBJECTS).filter(s => s.attribute === attribute && (!stage || s.stages.includes(stage))).map(s => s.label).join(', ');

  return (
    <div className="adventure stack gap-16">
      <h1 className="fs-20 text-main m-0">Ficha do Herói</h1>
      <HeroHud user={user} hero={hero} />

      <Section title="Atributos" icon={<Sparkles size={20} className="text-brand" />}>
        <p className="fs-md text-soft mt-0 mb-12">Cada habilidade que você domina aumenta 1 ponto no atributo da matéria.</p>
        <ul className="sheet-attributes">
          {ATTRIBUTES.map(({ id, icon: Icon }) => (
            <li key={id}>
              <Icon size={20} className="text-brand" />
              <strong className="sheet-value">{hero.stats[id]}</strong>
              <span className="bold text-main fs-sm">{ATTRIBUTE_LABELS[id]}</span>
              <span className="fs-xs text-soft">{subjectsOf(id)}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Conquistas" icon={<Trophy size={20} className="text-accent" />}>
        <p className="fs-md text-soft mt-0 mb-12">
          Patamar <strong className="text-main">{journey.name}</strong> · {hero.milestones.length} {hero.milestones.length === 1 ? 'conquista' : 'conquistas'}
          {user.unlockedBadges.length > 0 && ` · medalhas: ${user.unlockedBadges.join(', ')}`}
        </p>
        {(remaining.personal > 0 || remaining.hero > 0) && (
          <p className="fs-md text-soft mt-0 mb-12">Para subir de nível, além do XP: {remaining.personal} pessoais e {remaining.hero} de herói.</p>
        )}
        {recent.length === 0
          ? <p className="fs-md text-soft m-0">Sua primeira conquista vai aparecer aqui.</p>
          : (
            <ul className="stack gap-8 p-0 m-0" style={{ listStyle: 'none' }}>
              {recent.map(m => (
                <li key={m.id} className="p-12 bg-soft" style={{ borderRadius: 'var(--radius-md)' }}>
                  <strong className="block fs-lg text-main">{m.title}</strong>
                  <span className="fs-xs text-soft">{formatDate(m.achievedAt)}</span>
                </li>
              ))}
            </ul>
          )}
      </Section>

      {observations.length > 0 && (
        <Section title="Observações do Mestre" icon={<Eye size={20} className="text-brand" />}>
          <p className="fs-md text-soft mt-0 mb-12">O que seus professores viram você fazer. Não vale nota.</p>
          <ObservationList observations={observations} />
        </Section>
      )}

      <Section title="Mochila" icon={<Backpack size={20} className="text-brand" />}>
        {!!inventory.tools?.length && <p className="fs-md text-main mt-0 mb-12">Ferramentas de estudo: {inventory.tools.length}, {inventory.tools.filter(t => t.litAt).length} acesas.</p>}
        {items.length === 0 && !inventory.tools?.length
          ? <p className="fs-md text-soft mt-0 mb-12">Sua mochila está vazia. Você tem {inventory.coins} moedas.</p>
          : (
            <ul className="row wrap gap-8 p-0 mt-0 mb-12" style={{ listStyle: 'none' }}>
              {items.map(i => (
                <li key={i.id} className="p-12 bg-soft fs-md bold text-main" style={{ borderRadius: 'var(--radius-md)' }}>
                  {i.name} <span className="fs-xs text-soft">({RARITY_LABELS[i.rarity]})</span>
                </li>
              ))}
            </ul>
          )}
        {opens('student-shop') && <button type="button" className="btn btn-secondary" onClick={() => onNavigate('student-shop')}>Ir para a loja</button>}
      </Section>

      {opens('mission-board') && (
        <button type="button" className="adventure-link" onClick={() => onNavigate('mission-board')}>
          <BookHeart size={20} className="text-brand no-shrink" />
          <span className="flex-1">
            <span className="block fs-lg bold text-main">Diário do Herói</span>
            <span className="block fs-xs text-soft">{journalPages === 0 ? 'Nenhuma página ainda' : `${journalPages} ${journalPages === 1 ? 'página escrita' : 'páginas escritas'}`}</span>
          </span>
        </button>
      )}
      <button type="button" className="adventure-link" onClick={() => onNavigate('profile')}>
        <Palette size={20} className="text-brand no-shrink" />
        <span className="flex-1 fs-lg bold text-main">Mudar a aparência do herói</span>
      </button>
    </div>
  );
}
