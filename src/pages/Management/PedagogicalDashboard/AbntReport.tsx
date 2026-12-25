import type { PedagogicalData } from './usePedagogicalData';
import { AbntCover } from './AbntCover';
import { AbntIndicators } from './AbntIndicators';
import { AbntClasses } from './AbntClasses';
import { AbntRisk } from './AbntRisk';
import { AbntSignatures } from './AbntSignatures';

/** Relatório técnico-pedagógico no padrão ABNT: só aparece na impressão */
export function AbntReport({ data }: { data: PedagogicalData }) {
  return (
    <div className="abnt-document-print">
      <AbntCover config={data.config} now={data.now} />
      <AbntIndicators data={data} />
      <AbntClasses classes={data.classes} />
      <AbntRisk studentsAtRisk={data.studentsAtRisk} />
      <AbntSignatures config={data.config} now={data.now} />
    </div>
  );
}
