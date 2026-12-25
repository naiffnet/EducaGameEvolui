import type { User } from '../../../types';
import { DailyDashboard } from '../../../components/DailyDashboard';
import { parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import { HeroSheet } from './HeroSheet';
import { ClassRanking } from './ClassRanking';
import { MyBadges } from './MyBadges';
import { TeacherFeedback } from './TeacherFeedback';

interface EvolutionViewProps {
  user: User;
  students: User[];
  onCompleteTask: (taskId: string) => void;
}

export function EvolutionView({ user, students, onCompleteTask }: EvolutionViewProps) {
  return (
    <div id="evolution-tab-panel" role="tabpanel" aria-labelledby="tab-evolution">
      <div className="split-layout" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '32px', alignItems: 'start', marginBottom: '32px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {user.rpgCharacter && (
            <DailyDashboard
              character={user.rpgCharacter}
              schoolYear={parseSchoolYear(user.schoolClass)}
              onCompleteTask={onCompleteTask}
            />
          )}
          <HeroSheet hero={user.rpgCharacter} />
        </div>

        <ClassRanking students={students} currentUserId={user.id} />
      </div>

      <div className="split-layout" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '32px', alignItems: 'start' }}>
        <MyBadges badges={user.unlockedBadges} />
        <TeacherFeedback notes={user.teacherNotes} />
      </div>
    </div>
  );
}
