import type { AttendanceCase } from '../../../types';
import type { FollowUpState } from './useFollowUp';
import { CaseCard } from './CaseCard';

interface CaseSectionProps {
  id: string;
  title: string;
  empty: string;
  cases: AttendanceCase[];
  state: FollowUpState;
}

export function CaseSection({ id, title, empty, cases, state }: CaseSectionProps) {
  return (
    <section aria-labelledby={id} className="mb-24">
      <h2 id={id} className="fs-18 text-main">{title} ({cases.length})</h2>
      {cases.length === 0 ? <p className="text-faint">{empty}</p> : (
        <div className="grid gap-10">{cases.map(c => <CaseCard key={c.id} attendanceCase={c} state={state} />)}</div>
      )}
    </section>
  );
}
