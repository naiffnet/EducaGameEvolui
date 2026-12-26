import React, { useState } from 'react';
import { DirectMessaging } from '../../../components/DirectMessaging';
import { SubjectSkillBoard } from '../../../components/SubjectSkillBoard';
import { buildFamilyAlerts, type FamilyTab } from '../../../engine/FamilyInsights';
import {
  Users, Award, Calendar, GraduationCap, DollarSign, ShieldAlert, MessageSquare, LayoutDashboard, FileText,
} from 'lucide-react';
import { useFamilyData } from './useFamilyData';
import { FamilyTabs, type FamilyTabItem } from './FamilyTabs';
import { FamilyHeader } from './FamilyHeader';
import { SummaryTab } from './SummaryTab';
import { AcademicTab } from './AcademicTab';
import { AttendanceTab } from './AttendanceTab';
import { FinancialTab } from './FinancialTab';
import { NotesTab } from './NotesTab';

export const FamilyPortal: React.FC = () => {
  const { currentUser, students, selectedStudent, setSelectedStudentId, show, data, weekly } = useFamilyData();
  const [activeTab, setActiveTab] = useState<FamilyTab>('summary');

  if (!currentUser || currentUser.role !== 'GUARDIAN') {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
        <ShieldAlert size={48} className="text-warning mb-16" />
        <h2>Acesso Restrito</h2>
        <p>Esta página é reservada exclusivamente para contas de Responsáveis (Família).</p>
      </div>
    );
  }

  if (students.length === 0 || !selectedStudent || !data || !weekly) {
    return (
      <div className="card" style={{ maxWidth: 650, margin: '40px auto', padding: 40, textAlign: 'center' }}>
        <Users size={56} className="text-brand mb-16" />
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 8, color: 'var(--text-primary)' }}>
          Nenhum Dependente Vinculado
        </h2>
        <p className="text-soft fs-14 leading-relaxed mb-20">
          Sua conta de Responsável (<strong>{currentUser.name}</strong>) ainda não possui nenhum estudante vinculado na secretaria escolar.
        </p>
        <div style={{ padding: '14px 18px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--text-tertiary)' }}>
          💡 Solicite à coordenação ou administração da escola para vincular seu e-mail (<code>{currentUser.email}</code>) à matrícula do seu filho.
        </div>
      </div>
    );
  }

  const firstName = selectedStudent.name.split(' ')[0];
  const alerts = buildFamilyAlerts({
    now: data.now, grades: data.academicRecord.grades, attendance: data.attendance, invoices: data.invoices,
    submissions: data.submissions, notes: selectedStudent.teacherNotes, show,
  });
  const urgent = alerts.filter(a => a.level !== 'info').length;

  const tabs: FamilyTabItem[] = [
    { id: 'summary', label: 'Resumo', icon: <LayoutDashboard size={16} />, badge: urgent || undefined, visible: true },
    { id: 'academic', label: 'Boletim', icon: <GraduationCap size={16} />, visible: show.grades },
    { id: 'skills', label: 'Habilidades', icon: <Award size={16} />, visible: show.skills },
    { id: 'attendance', label: 'Frequência', icon: <Calendar size={16} />, visible: show.attendance },
    { id: 'financial', label: 'Financeiro', icon: <DollarSign size={16} />, visible: show.financial },
    { id: 'notes', label: 'Pareceres', icon: <FileText size={16} />, badge: selectedStudent.teacherNotes.length + data.observations.length || undefined, visible: true },
    { id: 'messages', label: 'Mensagens', icon: <MessageSquare size={16} />, visible: show.messages },
  ];
  const visibleTabs = tabs.filter(t => t.visible);
  const tab = visibleTabs.some(t => t.id === activeTab) ? activeTab : 'summary';
  const canOpen = (id: FamilyTab) => visibleTabs.some(t => t.id === id);

  const selectStudent = (id: string) => {
    setSelectedStudentId(id);
    setActiveTab('summary');
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '12px 0' }}>
      <FamilyHeader guardian={currentUser} students={students} student={selectedStudent} onSelectStudent={selectStudent} data={data} show={show} />
      <FamilyTabs tabs={visibleTabs} active={tab} onSelect={setActiveTab} />

      <div role="tabpanel" id="family-tabpanel" aria-labelledby={`family-tab-${tab}`}>
        {tab === 'summary' && (
          <SummaryTab guardian={currentUser} student={selectedStudent} data={data} weekly={weekly} show={show} alerts={alerts} canOpen={canOpen} onOpenTab={setActiveTab} />
        )}
        {tab === 'skills' && <SubjectSkillBoard key={selectedStudent.id} student={selectedStudent} readOnlyAudience="guardian" />}
        {tab === 'academic' && <AcademicTab data={data} firstName={firstName} />}
        {tab === 'attendance' && <AttendanceTab attendance={data.attendance} firstName={firstName} />}
        {tab === 'financial' && <FinancialTab invoices={data.invoices} />}
        {tab === 'notes' && <NotesTab notes={selectedStudent.teacherNotes} observations={data.observations} />}
        {tab === 'messages' && <DirectMessaging />}
      </div>
    </div>
  );
};
