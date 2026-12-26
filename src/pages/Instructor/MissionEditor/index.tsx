import React, { useState } from 'react';
import { Swords, Plus, HourglassIcon, BookHeart } from 'lucide-react';
import { Tabs } from '../../../components/ui/Tabs';
import { useMissionData } from './useMissionData';
import { useMissionForm } from './useMissionForm';
import { useMissionReview } from './useMissionReview';
import { CourseSelector } from './CourseSelector';
import { MissionForm } from './MissionForm';
import { MissionList } from './MissionList';
import { ReviewQueue } from './ReviewQueue';
import { StudentJournals } from './StudentJournals';

export const MissionEditor: React.FC = () => {
  const data = useMissionData();
  const form = useMissionForm(data);
  const review = useMissionReview(data);
  const { currentUser, courseMissions, courseJournal, pendingQueue, selectedCourseId } = data;
  const [activeTab, setActiveTab] = useState<'missions' | 'queue' | 'journal'>('missions');

  if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'INSTRUCTOR') {
    return (
      <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>
        <Swords size={48} style={{ opacity: 0.3 }} />
        <p>Acesso restrito a professores e administradores.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'left' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div className="row gap-12 mb-6">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Swords size={24} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Estúdio de Missões & Desafios RPG
              </h1>
              <span className="fs-md text-faint">
                Gestão e controle completo de atributos do banco de dados para atividades pedagógicas
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={form.handleNewClick}
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', borderRadius: 'var(--radius-md)', fontWeight: 800 }}
          disabled={!selectedCourseId}
        >
          <Plus size={18} /> Nova Missão no BD
        </button>
      </div>

      {/* Tabs: Missões, Fila de Validação e Diário dos Alunos */}
      <Tabs
        variant="underline"
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'missions', label: `Banco de Missões (${courseMissions.length})`, icon: <Swords size={16} /> },
          { id: 'queue', label: `Fila de Validação (${pendingQueue.length})`, icon: <HourglassIcon size={16} className="text-warning" /> },
          { id: 'journal', label: `Diário dos Alunos (${courseJournal.length})`, icon: <BookHeart size={16} /> },
        ]}
      />

      <CourseSelector data={data} />

      {form.showForm && <MissionForm state={form} courseStudents={data.courseStudents} skillLabel={data.skillLabel} />}

      {activeTab === 'missions' && <MissionList data={data} form={form} />}
      {activeTab === 'queue' && <ReviewQueue data={data} review={review} />}
      {activeTab === 'journal' && <StudentJournals data={data} />}
    </div>
  );
};
