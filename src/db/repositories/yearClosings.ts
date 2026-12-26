import type { YearClosing, YearClosingRow } from '../../types';
import { KEYS, readJsonOr, writeJson } from '../storage';

/** Encerramento do ano letivo e rematrícula */
export const yearClosingsRepository = {
  getYearClosings: (): YearClosing[] => readJsonOr<YearClosing[]>(KEYS.YEAR_CLOSINGS, []).sort((a, b) => b.year - a.year),

  getYearClosing(year: number): YearClosing | undefined {
    return yearClosingsRepository.getYearClosings().find(c => c.year === year);
  },

  saveYearClosing(closing: YearClosing) {
    const list = yearClosingsRepository.getYearClosings().filter(c => c.year !== closing.year);
    list.push(closing);
    writeJson(KEYS.YEAR_CLOSINGS, list);
  },

  updateYearClosingRow(year: number, studentId: string, patch: Partial<YearClosingRow>, by: { name: string }) {
    const closing = yearClosingsRepository.getYearClosing(year);
    if (!closing) return;
    yearClosingsRepository.saveYearClosing({
      ...closing,
      rows: closing.rows.map(r => (r.studentId === studentId ? { ...r, ...patch, updatedAt: new Date().toISOString(), updatedByName: by.name } : r)),
    });
  },
};
