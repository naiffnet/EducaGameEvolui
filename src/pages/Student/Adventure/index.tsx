import { useMemo } from 'react';
import type { TabId } from '../../../config/tabs';
import { canOpenTab } from '../../../config/navigation';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { RpgCharacter, User } from '../../../types';
import { getQuests, type Quest, type QuestKind } from '../../../engine/DailyQuest';
import { buildTraining } from '../../../engine/HeroTraining';
import { buildSubjectProgress, parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import { AnnouncementBoard } from '../../../components/AnnouncementBoard';
import { HeroHud } from '../../../components/HeroHud';
import { StudentGate } from '../StudentGate';
import { BossLink } from './BossLink';
import { IslandLink } from './IslandLink';
import { SeasonLink } from './SeasonLink';
import { OtherQuests, QuestCard } from './QuestCard';

interface AdventureProps {
  onNavigate: (tab: TabId) => void;
  onSelectCourse: (courseId: string) => void;
}

/** Tela de cada tipo de quest; a aula abre direto no curso */
const QUEST_TAB: Record<Exclude<QuestKind, 'lesson'>, TabId> = {
  retry: 'mission-board', rescue: 'mission-board', mission: 'mission-board', journal: 'mission-board', skill: 'subject-skills', training: 'training',
};

/** Início do aluno: o herói, a quest do dia e a turma */
export function Adventure(props: AdventureProps) {
  const { currentUser } = useAuth();
  return (
    <StudentGate>
      {currentUser?.rpgCharacter && <AdventureContent {...props} user={currentUser} hero={currentUser.rpgCharacter} />}
    </StudentGate>
  );
}

function AdventureContent({ user, hero, onNavigate, onSelectCourse }: AdventureProps & { user: User; hero: RpgCharacter }) {
  const { config } = useSystem();
  const { enabledModules } = config;

  const quests = useMemo(() => {
    const opens = (tab: TabId) => canOpenTab(user, enabledModules, tab);
    const schoolYear = parseSchoolYear(user.schoolClass);
    return getQuests({
      student: user,
      missions: opens('mission-board') ? db.getMissions() : [],
      submissions: db.getSubmissionsForStudent(user.id),
      courses: db.getCourses(),
      progress: schoolYear && opens('subject-skills') ? buildSubjectProgress(db.getSubjectSkills(), db.getSkillAssessments(), user.id, schoolYear) : [],
      journal: db.getJournalEntries(),
      trainingToday: opens('training') ? buildTraining(user, db.getTrainingQuestions(), db.getSubjectSkills(), db.getTrainingRecords()).length : 0,
    }).filter(q => q.kind !== 'journal' || opens('mission-board'));
  }, [user, enabledModules]);

  const start = (quest: Quest) => (quest.kind === 'lesson' ? onSelectCourse(quest.refId) : onNavigate(QUEST_TAB[quest.kind]));
  const [today, ...others] = quests;

  return (
    <div className="adventure stack gap-16">
      <h1 className="sr-only">Aventura</h1>
      <HeroHud user={user} hero={hero} compact />
      <QuestCard quest={today} onStart={start} />
      <OtherQuests quests={others} onStart={start} />
      {canOpenTab(user, enabledModules, 'island') && <IslandLink user={user} onOpen={() => onNavigate('island')} />}
      {canOpenTab(user, enabledModules, 'season-map') && <SeasonLink user={user} onOpen={() => onNavigate('season-map')} />}
      {canOpenTab(user, enabledModules, 'boss-fight') && <BossLink user={user} onOpen={() => onNavigate('class-team')} />}
      <AnnouncementBoard />
    </div>
  );
}
