import type { User } from '../../../types';
import { AnnouncementBoard } from '../../../components/AnnouncementBoard';
import { FamilySurveyCard, PrivacyConsentCard } from '../../../components/FamilyVoice';
import type { FamilyAlert, FamilyTab } from '../../../engine/FamilyInsights';
import { weeklyNoteText, type WeeklyNote } from '../../../engine/FamilyWeekly';
import { ReadAloud } from '../../../components/ReadAloud';
import { WeeklyNoteCard } from '../../../components/WeeklyNoteCard';
import type { StudentData, VisibleModules } from './useFamilyData';
import { AttentionList } from './AttentionList';
import { AchievementsCard } from './AchievementsCard';
import { MissionsCard } from './MissionsCard';
import { HomeTips } from './HomeTips';

interface SummaryTabProps {
  guardian: User;
  student: User;
  data: StudentData;
  weekly: WeeklyNote;
  show: VisibleModules;
  alerts: FamilyAlert[];
  canOpen: (tab: FamilyTab) => boolean;
  onOpenTab: (tab: FamilyTab) => void;
}

export function SummaryTab({ guardian, student, data, weekly, show, alerts, canOpen, onOpenTab }: SummaryTabProps) {
  const firstName = student.name.split(' ')[0];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <PrivacyConsentCard key={`consent-${student.id}`} guardian={guardian} student={student} />
      <WeeklyNoteCard note={weekly} title={`Recado da semana de ${firstName}`} actions={<ReadAloud text={weeklyNoteText(firstName, weekly)} />} />
      <AttentionList alerts={alerts} canOpen={canOpen} onOpenTab={onOpenTab} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 18 }}>
        <AchievementsCard achievements={data.achievements} firstName={firstName} now={data.now} />
        {show.missions && <MissionsCard missions={data.missions} firstName={firstName} now={data.now} />}
      </div>

      <HomeTips tips={data.tips} firstName={firstName} showSkills={show.skills} />
      <FamilySurveyCard guardian={guardian} />
      <AnnouncementBoard />
    </div>
  );
}
