import React, { useState } from 'react';
import { db } from '../../db/database';
import type { SchoolReport, User } from '../../types';
import { newId } from '../../lib/ids';
import { toISODate } from '../../lib/dates';

/** Denúncias: lista, formulário e envio */
export function useReports(currentUser: User) {
  const [reports, setReports] = useState<SchoolReport[]>(() => db.getSchoolReports());
  // Protocolos das denúncias anônimas feitas por este aluno. Ficam só no dispositivo dele,
  // nunca no registro da denúncia, para que a equipe não consiga identificar o autor.
  const anonProtocolsKey = `lms_my_anon_reports_${currentUser.id}`;
  const [myAnonymousProtocols, setMyAnonymousProtocols] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(anonProtocolsKey) || '[]');
    } catch {
      return [];
    }
  });

  const [showReportForm, setShowReportForm] = useState(false);
  const [draft, setDraft] = useState({
    isAnonymous: true,
    category: 'BULLYING' as SchoolReport['category'],
    urgency: 'NORMAL' as SchoolReport['urgency'],
    location: 'Pátio Escolar / Intervalo',
    incidentDate: toISODate(),
    description: '',
    involvedPeople: '',
  });
  const set = (changes: Partial<typeof draft>) => setDraft(d => ({ ...d, ...changes }));

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.description.trim()) {
      alert('Por favor, descreva detalhadamente a ocorrência.');
      return;
    }

    const protocol = `PROT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const { isAnonymous, ...details } = draft;
    const newReport: SchoolReport = {
      id: newId('rep'),
      protocolNumber: protocol,
      isAnonymous,
      reporterStudentId: isAnonymous ? undefined : currentUser.id,
      reporterStudentName: isAnonymous ? undefined : currentUser.name,
      ...details,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    db.saveSchoolReport(newReport);
    if (isAnonymous) {
      const updatedProtocols = [...myAnonymousProtocols, protocol];
      localStorage.setItem(anonProtocolsKey, JSON.stringify(updatedProtocols));
      setMyAnonymousProtocols(updatedProtocols);
    }
    setReports(db.getSchoolReports());
    setShowReportForm(false);
    set({ description: '', involvedPeople: '' });
    alert(`🛡️ Ocorrência enviada com sucesso! Guarde o seu número de protocolo: ${protocol}`);
  };

  const myReports = currentUser.role === 'STUDENT'
    ? reports.filter(r => r.reporterStudentId === currentUser.id || myAnonymousProtocols.includes(r.protocolNumber))
    : reports;

  return { myReports, showReportForm, setShowReportForm, draft, set, handleCreateReport };
}

export type ReportsState = ReturnType<typeof useReports>;
