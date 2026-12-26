import { BookHeart } from 'lucide-react';
import { EmptyState } from '../../../components/ui/EmptyState';
import { JournalPage } from '../../../components/HeroJournal/JournalPage';
import { EMPTY_BOX } from './styles';
import type { MissionData } from './useMissionData';

/** Diário do Herói dos alunos do curso, só para leitura */
export function StudentJournals({ data }: { data: MissionData }) {
  const { courseJournal, courseStudents } = data;
  if (courseJournal.length === 0) {
    return (
      <EmptyState title="Nenhuma página ainda" icon={<BookHeart size={36} className="text-brand" />} style={EMPTY_BOX}>
        Quando os alunos deste curso escreverem sobre uma missão ou um chefão, as reflexões aparecem aqui.
      </EmptyState>
    );
  }
  return (
    <div>
      <p className="fs-md text-soft mt-0 mb-16">
        O que os alunos contam que aprenderam e fariam diferente. Use para conversar com eles; o diário não vale nota.
      </p>
      <div className="stack gap-14">
        {courseJournal.map(entry => (
          <JournalPage key={entry.id} entry={entry} author={courseStudents.find(s => s.id === entry.studentId)?.name} />
        ))}
      </div>
    </div>
  );
}
