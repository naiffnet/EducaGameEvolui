import type { User } from '../../../types';
import { DailyDashboard } from '../../../components/DailyDashboard';
import { parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import { HeroSheet } from './HeroSheet';
import { ClassMural } from './ClassMural';
import { MyBadges } from './MyBadges';
import { TeacherFeedback } from './TeacherFeedback';

interface EvolutionViewProps {
  user: User;
  users: User[];
  onCompleteTask: (taskId: string) => void;
}

export function EvolutionView({ user, users, onCompleteTask }: EvolutionViewProps) {
  return (
    <div id="evolution-tab-panel" role="tabpanel" aria-labelledby="tab-evolution">
      <div className="split-layout" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '32px', alignItems: 'start', marginBottom: '32px' }}>
        <div className="stack gap-24">
          {user.rpgCharacter && (
            <DailyDashboard
              character={user.rpgCharacter}
              schoolYear={parseSchoolYear(user.schoolClass)}
              onCompleteTask={onCompleteTask}
            />
          )}
          <HeroSheet hero={user.rpgCharacter} />
        </div>

        <ClassMural user={user} users={users} />
      </div>

      <div className="split-layout" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '32px', alignItems: 'start' }}>
        <MyBadges badges={user.unlockedBadges} />
        <TeacherFeedback notes={user.teacherNotes} />
      </div>
    </div>
  );
}
