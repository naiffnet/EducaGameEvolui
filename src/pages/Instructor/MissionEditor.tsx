import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { Course, User, Mission, MissionSubmission, MissionType, RpgClass, SubjectSkill } from '../../types';
import { SUBJECTS, SCHOOL_YEARS, parseSchoolYear } from '../../engine/SkillMasteryEngine';
import { RPG_CLASS_NAMES, MISSION_TYPE_LABELS } from '../../types';
import { 
  Swords, 
  Plus, 
  Users, 
  Zap, 
  HourglassIcon, 
  CheckCircle2, 
  XCircle, 
  Ban, 
  Trophy, 
  Coins, 
  Edit3, 
  Copy, 
  Trash2, 
  Sparkles,
  GraduationCap
} from 'lucide-react';

function toDateInputValue(iso: string): string {
  return iso.slice(0, 10);
}

export const MissionEditor: React.FC = () => {
  const { currentUser } = useAuth();
  const { addLog } = useSystem();

  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [submissions, setSubmissions] = useState<MissionSubmission[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'missions' | 'queue'>('missions');
  const [showForm, setShowForm] = useState(false);
  const [editingMissionId, setEditingMissionId] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewScores, setReviewScores] = useState<Record<string, string>>({});
  const [subjectSkills, setSubjectSkills] = useState<SubjectSkill[]>([]);
  const [skillId, setSkillId] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<MissionType>('CHALLENGE');
  const [category, setCategory] = useState('Prática');
  const [xpReward, setXpReward] = useState(150);
  const [coinsReward, setCoinsReward] = useState(40);
  const [bonusStrength, setBonusStrength] = useState(0);
  const [bonusIntelligence, setBonusIntelligence] = useState(0);
  const [bonusDexterity, setBonusDexterity] = useState(0);
  const [minLevel, setMinLevel] = useState(1);
  const [requiredClass, setRequiredClass] = useState<string>('ALL');
  const [milestoneType, setMilestoneType] = useState<'PERSONAL' | 'HERO'>('PERSONAL');
  const [requiresValidation, setRequiresValidation] = useState(true);
  const [schoolClassFilter, setSchoolClassFilter] = useState('ALL');
  const [dueAt, setDueAt] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 7);
    return toDateInputValue(d.toISOString());
  });
  const [targetStudentIds, setTargetStudentIds] = useState<string[]>([]);

  const load = useCallback(() => {
    if (!currentUser) return;
    const allCourses = db.getCourses();
    const myCourses = currentUser.role === 'ADMIN' ? allCourses : allCourses.filter(c => c.instructorId === currentUser.id);
    setCourses(myCourses);
    setSelectedCourseId(prev => prev || (myCourses.length > 0 ? myCourses[0].id : ''));
    setStudents(db.getUsers().filter(u => u.role === 'STUDENT'));
    setMissions(db.getMissions());
    setSubmissions(db.getMissionSubmissions());
    setSubjectSkills(db.getSubjectSkills());
  }, [currentUser]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (milestoneType === 'HERO') setRequiresValidation(true);
  }, [milestoneType]);

  useEffect(() => {
    if (milestoneType === 'HERO') return;
    setRequiresValidation(type !== 'BLITZ');
  }, [type, milestoneType]);

  const courseMissions = useMemo(
    () => missions.filter(m => m.courseId === selectedCourseId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [missions, selectedCourseId]
  );

  const courseStudents = useMemo(
    () => students.filter(s => s.enrolledCourses.includes(selectedCourseId)),
    [students, selectedCourseId]
  );

  const availableSchoolClasses = useMemo(() => {
    const set = new Set<string>(['9º Ano A', '10º Ano B', '11º Ano C']);
    students.forEach(s => {
      if (s.schoolClass) set.add(s.schoolClass);
    });
    return Array.from(set);
  }, [students]);

  /** Habilidades oferecidas no formulário: as do ano da turma alvo, ou todas */
  const skillOptions = useMemo(() => {
    const year = schoolClassFilter === 'ALL' ? null : parseSchoolYear(schoolClassFilter);
    return subjectSkills.filter(s => !year || s.schoolYear === year);
  }, [subjectSkills, schoolClassFilter]);

  const skillLabel = (id?: string) => {
    const s = id ? subjectSkills.find(x => x.id === id) : undefined;
    if (!s) return null;
    const year = SCHOOL_YEARS.find(y => y.id === s.schoolYear)?.label ?? s.schoolYear;
    return `${SUBJECTS[s.subject].emoji} ${s.title} (${SUBJECTS[s.subject].label}, ${year})`;
  };

  const pendingQueue = useMemo(() => {
    if (!currentUser) return [];
    const relevantMissionIds = new Set(
      (currentUser.role === 'ADMIN' ? missions : missions.filter(m => m.instructorId === currentUser.id))
        .map(m => m.id)
    );
    return submissions
      .filter(s => s.status === 'PENDING' && relevantMissionIds.has(s.missionId))
      .map(s => ({ submission: s, mission: missions.find(m => m.id === s.missionId) }))
      .filter((x): x is { submission: MissionSubmission; mission: Mission } => !!x.mission);
  }, [currentUser, missions, submissions]);

  const resetForm = () => {
    setTitle(''); setDescription(''); setType('CHALLENGE'); setCategory('Prática');
    setXpReward(150); setCoinsReward(40); setBonusStrength(0); setBonusIntelligence(0); setBonusDexterity(0);
    setMinLevel(1); setRequiredClass('ALL'); setMilestoneType('PERSONAL'); setRequiresValidation(true);
    setSchoolClassFilter('ALL'); setTargetStudentIds([]); setEditingMissionId(null); setSkillId('');
    const d = new Date(); d.setDate(d.getDate() + 7);
    setDueAt(toDateInputValue(d.toISOString()));
    setShowForm(false);
  };

  const handleEditClick = (mission: Mission) => {
    setEditingMissionId(mission.id);
    setTitle(mission.title);
    setDescription(mission.description);
    setType(mission.type);
    setCategory(mission.category || 'Prática');
    setXpReward(mission.xpReward || 100);
    setCoinsReward(mission.coinsReward || 25);
    setBonusStrength(mission.statBonus?.strength || 0);
    setBonusIntelligence(mission.statBonus?.intelligence || 0);
    setBonusDexterity(mission.statBonus?.dexterity || 0);
    setMinLevel(mission.minLevel || 1);
    setRequiredClass(mission.requiredClass || 'ALL');
    setMilestoneType(mission.milestoneType || 'PERSONAL');
    setRequiresValidation(mission.requiresValidation);
    setSchoolClassFilter(mission.schoolClass || 'ALL');
    setTargetStudentIds(mission.targetStudentIds || []);
    setSkillId(mission.skillId || '');
    setDueAt(toDateInputValue(mission.dueAt));
    setShowForm(true);
  };

  const handleCloneClick = (mission: Mission) => {
    setTitle(`${mission.title} (Cópia)`);
    setDescription(mission.description);
    setType(mission.type);
    setCategory(mission.category || 'Prática');
    setXpReward(mission.xpReward);
    setCoinsReward(mission.coinsReward || 25);
    setBonusStrength(mission.statBonus?.strength || 0);
    setBonusIntelligence(mission.statBonus?.intelligence || 0);
    setBonusDexterity(mission.statBonus?.dexterity || 0);
    setMinLevel(mission.minLevel || 1);
    setRequiredClass(mission.requiredClass || 'ALL');
    setMilestoneType(mission.milestoneType);
    setRequiresValidation(mission.requiresValidation);
    setSchoolClassFilter(mission.schoolClass || 'ALL');
    setTargetStudentIds(mission.targetStudentIds || []);
    setSkillId(mission.skillId || '');
    setEditingMissionId(null);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!currentUser || !selectedCourseId || !title.trim()) return;
    if (type === 'REQUESTED' && targetStudentIds.length === 0) return;

    const statBonus = (bonusStrength > 0 || bonusIntelligence > 0 || bonusDexterity > 0)
      ? { strength: bonusStrength, intelligence: bonusIntelligence, dexterity: bonusDexterity }
      : undefined;

    const missionData: Mission = {
      id: editingMissionId || `mission-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      courseId: selectedCourseId,
      instructorId: currentUser.id,
      instructorName: currentUser.name,
      title: title.trim(),
      description: description.trim(),
      type,
      category,
      xpReward,
      coinsReward,
      statBonus,
      minLevel: Math.max(1, minLevel),
      requiredClass: requiredClass === 'ALL' ? undefined : (requiredClass as RpgClass),
      skillId: skillId || undefined,
      milestoneType,
      requiresValidation,
      targetStudentIds: type === 'REQUESTED' ? targetStudentIds : undefined,
      schoolClass: schoolClassFilter === 'ALL' ? undefined : schoolClassFilter,
      availableFrom: new Date().toISOString(),
      dueAt: new Date(dueAt + 'T23:59:59').toISOString(),
      createdAt: new Date().toISOString(),
      active: true,
    };

    if (editingMissionId) {
      db.updateMission(missionData);
      addLog('Missão Atualizada', `"${missionData.title}" foi editada com sucesso pelo instrutor.`);
    } else {
      db.addMission(missionData);
      addLog('Missão Criada', `"${missionData.title}" (${MISSION_TYPE_LABELS[type]}) criada com sucesso no BD.`);
    }

    resetForm();
    load();
  };

  const handleCloseEarly = (mission: Mission) => {
    db.updateMission({ ...mission, closedEarly: true });
    addLog('Missão Encerrada', `"${mission.title}" encerrada no BD.`);
    load();
  };

  const handleDelete = (mission: Mission) => {
    if (window.confirm(`Tem certeza que deseja excluir a missão "${mission.title}" do Banco de Dados?`)) {
      db.deleteMission(mission.id);
      addLog('Missão Excluída', `"${mission.title}" removida do BD.`);
      load();
    }
  };

  const handleReview = (submissionId: string, decision: 'APPROVED' | 'REJECTED') => {
    if (!currentUser) return;
    const note = reviewNotes[submissionId]?.trim() || (decision === 'APPROVED' ? 'Excelente trabalho! Atividade aprovada.' : 'Necessita de correções.');

    const submission = submissions.find(s => s.id === submissionId);
    const mission = missions.find(m => m.id === submission?.missionId);
    const linkedSkill = decision === 'APPROVED' && mission?.skillId && subjectSkills.some(s => s.id === mission.skillId) ? mission.skillId : null;
    const score = parseFloat((reviewScores[submissionId] ?? '').replace(',', '.'));
    if (linkedSkill && !(score >= 0 && score <= 10)) {
      alert('Informe a nota da habilidade (0 a 10) para aprovar esta entrega.');
      return;
    }

    const reviewed = db.reviewMissionSubmission(submissionId, decision, note, currentUser.id, currentUser.name);
    if (!reviewed) {
      alert('Esta entrega já foi avaliada ou não existe mais.');
      load();
      return;
    }

    // Missão ligada a uma habilidade: a aprovação vira avaliação da habilidade (histórico + recompensas)
    if (linkedSkill && submission && mission) {
      const result = db.assessSkill(submission.studentId, linkedSkill, score, `Missão "${mission.title}". ${note}`, { id: currentUser.id, name: currentUser.name });
      if (result?.reward?.masteredNow) {
        addLog('Habilidade Dominada', `Aluno dominou ${skillLabel(linkedSkill)} pela missão "${mission.title}".`);
      }
    }

    addLog(
      decision === 'APPROVED' ? 'Submissão Aprovada' : 'Submissão Recusada',
      `Entrega de missão avaliada pelo instrutor ${currentUser.name}.`
    );

    setReviewNotes(prev => { const next = { ...prev }; delete next[submissionId]; return next; });
    setReviewScores(prev => { const next = { ...prev }; delete next[submissionId]; return next; });
    load();
  };

  if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'INSTRUCTOR') {
    return (
      <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>
        <Swords size={48} style={{ opacity: 0.3 }} />
        <p>Acesso restrito a professores e administradores.</p>
      </div>
    );
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box', padding: '10px 12px', background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 14,
  };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'left' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Swords size={24} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Estúdio de Missões & Desafios RPG
              </h1>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
                Gestão e controle completo de atributos do banco de dados para atividades pedagógicas
              </span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => { resetForm(); setShowForm(true); }} 
          className="btn btn-primary" 
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', borderRadius: 'var(--radius-md)', fontWeight: 800 }}
          disabled={!selectedCourseId}
        >
          <Plus size={18} /> Nova Missão no BD
        </button>
      </div>

      {/* Tabs: Missões vs Fila de Validação */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '2px solid var(--border)', marginBottom: 24 }}>
        <button
          onClick={() => setActiveTab('missions')}
          className="btn"
          style={{
            padding: '10px 20px',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'missions' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'missions' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 800,
            borderRadius: 0,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <Swords size={16} /> Banco de Missões ({courseMissions.length})
        </button>

        <button
          onClick={() => setActiveTab('queue')}
          className="btn"
          style={{
            padding: '10px 20px',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'queue' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'queue' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 800,
            borderRadius: 0,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <HourglassIcon size={16} style={{ color: 'var(--warning)' }} /> Fila de Validação ({pendingQueue.length})
        </button>
      </div>

      {/* Course Selection Dropdown */}
      <div style={{ padding: '16px 20px', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', border: '1px solid var(--border)', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <GraduationCap size={20} style={{ color: 'var(--primary)' }} />
          <div>
            <label style={{ ...labelStyle, marginBottom: 0 }}>Selecione o Curso Alvo:</label>
            <select value={selectedCourseId} onChange={e => setSelectedCourseId(e.target.value)} style={{ ...inputStyle, minWidth: 260, marginTop: 4 }}>
              {courses.length === 0 && <option value="">Nenhum curso cadastrado</option>}
              {courses.map(c => <option key={c.id} value={c.id}>{c.title} ({c.category})</option>)}
            </select>
          </div>
        </div>

        <div style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', display: 'flex', gap: 16 }}>
          <span>Alunos Matriculados: <strong style={{ color: 'var(--text-primary)' }}>{courseStudents.length}</strong></span>
          <span>Missões Ativas: <strong style={{ color: 'var(--primary)' }}>{courseMissions.filter(m => !m.closedEarly).length}</strong></span>
        </div>
      </div>

      {/* FORM: Create or Edit Mission with FULL Database Attribute Controls */}
      {showForm && (
        <div className="card" style={{ marginBottom: 32, border: '2px solid var(--primary)', padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} style={{ color: 'var(--primary)' }} />
              {editingMissionId ? 'Editar Atributos da Missão' : 'Configurar Nova Missão/Desafio no BD'}
            </h3>
            <button className="btn btn-secondary" onClick={resetForm} style={{ padding: '4px 10px', fontSize: 12 }}>Fechar</button>
          </div>

          <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Título da Missão *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} style={inputStyle} placeholder="Ex: Desafio de Lógica e Componentes Reutilizáveis" />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Descrição Detalhada & Instruções de Entrega *</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Descreva os passos para o aluno cumprir a atividade..." />
            </div>

            <div>
              <label style={labelStyle}>Tipo de Atividade</label>
              <select value={type} onChange={e => setType(e.target.value as MissionType)} style={inputStyle}>
                {(Object.keys(MISSION_TYPE_LABELS) as MissionType[]).map(t => (
                  <option key={t} value={t}>{MISSION_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Categoria Pedagógica</label>
              <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
                <option value="Prática">Prática / Exercício</option>
                <option value="Código">Código & Programação</option>
                <option value="Lógica">Lógica & Raciocínio</option>
                <option value="Teoria">Teoria & Leitura</option>
                <option value="Grupo">Trabalho em Grupo</option>
              </select>
            </div>
          </div>

          {/* Section: Rewards & XP / Coins Payout */}
          <div style={{ background: 'var(--bg-tertiary)', padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: 16 }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Coins size={16} style={{ color: 'var(--accent)' }} /> Recompensas RPG ao Concluir
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(140px, 100%), 1fr))', gap: 12 }}>
              <div>
                <label style={labelStyle}>XP (Experiência)</label>
                <div style={{ position: 'relative' }}>
                  <input type="number" min={10} value={xpReward} onChange={e => setXpReward(Math.max(10, parseInt(e.target.value) || 0))} style={inputStyle} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Moedas da Loja</label>
                <input type="number" min={0} value={coinsReward} onChange={e => setCoinsReward(Math.max(0, parseInt(e.target.value) || 0))} style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>+ Força (Lógica)</label>
                <input type="number" min={0} value={bonusStrength} onChange={e => setBonusStrength(Math.max(0, parseInt(e.target.value) || 0))} style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>+ Inteligência</label>
                <input type="number" min={0} value={bonusIntelligence} onChange={e => setBonusIntelligence(Math.max(0, parseInt(e.target.value) || 0))} style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>+ Destreza</label>
                <input type="number" min={0} value={bonusDexterity} onChange={e => setBonusDexterity(Math.max(0, parseInt(e.target.value) || 0))} style={inputStyle} />
              </div>
            </div>
          </div>

          {/* Section: Prerequisites & Audience Constraints */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(160px, 100%), 1fr))', gap: 14, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Turma Alvo da Escola</label>
              <select value={schoolClassFilter} onChange={e => setSchoolClassFilter(e.target.value)} style={inputStyle}>
                <option value="ALL">Todas as Turmas do Curso</option>
                {availableSchoolClasses.map(sc => (
                  <option key={sc} value={sc}>{sc}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Nível Mínimo do Herói</label>
              <input type="number" min={1} value={minLevel} onChange={e => setMinLevel(Math.max(1, parseInt(e.target.value) || 1))} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Restrição por Classe</label>
              <select value={requiredClass} onChange={e => setRequiredClass(e.target.value)} style={inputStyle}>
                <option value="ALL">Todas as Classes (Livre)</option>
                {Object.keys(RPG_CLASS_NAMES).map(cls => (
                  <option key={cls} value={cls}>{RPG_CLASS_NAMES[cls as RpgClass]}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Data Limite de Entrega</label>
              <input type="date" value={dueAt} onChange={e => setDueAt(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="mission-skill" style={labelStyle}>Habilidade por matéria avaliada (opcional)</label>
            <select id="mission-skill" value={skillId} onChange={e => setSkillId(e.target.value)} style={inputStyle}>
              <option value="">Nenhuma: missão só de XP e moedas</option>
              {skillId && !skillOptions.some(s => s.id === skillId) && <option value={skillId}>{skillLabel(skillId) ?? skillId}</option>}
              {skillOptions.map(s => <option key={s.id} value={s.id}>{skillLabel(s.id)}</option>)}
            </select>
            <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
              Ao aprovar a entrega, você dá a nota (0–10) da habilidade. A nota entra no histórico do aluno e pode render domínio, superação e +1 no atributo da matéria.
            </span>
          </div>

          <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Tipo de Marco Gerado</label>
              <select value={milestoneType} onChange={e => setMilestoneType(e.target.value as 'PERSONAL' | 'HERO')} style={inputStyle}>
                <option value="PERSONAL">Marco Pessoal</option>
                <option value="HERO">Marco de Herói (Alto Valor RPG)</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Validação Pedagógica</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)', fontSize: 13, height: 40, cursor: 'pointer' }}>
                <input type="checkbox" checked={requiresValidation} disabled={milestoneType === 'HERO'} onChange={e => setRequiresValidation(e.target.checked)} />
                Exige aprovação do professor{milestoneType === 'HERO' && ' (obrigatório para Herói)'}
              </label>
            </div>
          </div>

          {/* Student Targeting if requested */}
          {type === 'REQUESTED' && (
            <div style={{ marginBottom: 16, background: 'var(--bg-tertiary)', padding: 14, borderRadius: 8, border: '1px solid var(--border)' }}>
              <label style={labelStyle}>Selecione os Alunos Alvo:</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {courseStudents.length === 0 && <span style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>Nenhum estudante matriculado neste curso.</span>}
                {courseStudents.map(s => {
                  const checked = targetStudentIds.includes(s.id);
                  return (
                    <label key={s.id} style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 'var(--radius-full)',
                      border: `1px solid ${checked ? 'var(--primary)' : 'var(--border)'}`,
                      background: checked ? 'var(--primary-glow)' : 'var(--bg-secondary)', fontSize: 13, color: 'var(--text-primary)', cursor: 'pointer',
                    }}>
                      <input
                        type="checkbox" checked={checked}
                        onChange={() => setTargetStudentIds(prev => checked ? prev.filter(id => id !== s.id) : [...prev, s.id])}
                      />
                      {s.name}
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
            <button onClick={resetForm} className="btn btn-secondary">Cancelar</button>
            <button
              onClick={handleSave}
              className="btn btn-primary"
              disabled={!title.trim() || (type === 'REQUESTED' && targetStudentIds.length === 0)}
              style={{ padding: '10px 24px', fontWeight: 800 }}
            >
              {editingMissionId ? 'Salvar Alterações no BD' : 'Criar Missão no BD'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: Missions Bank */}
      {activeTab === 'missions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {courseMissions.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <Swords size={36} style={{ color: 'var(--text-tertiary)', marginBottom: 12 }} />
              <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Nenhuma Missão Cadastrada</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 6 }}>
                Clique no botão <strong>"Nova Missão no BD"</strong> para criar o primeiro desafio deste curso.
              </p>
            </div>
          )}

          {courseMissions.map(mission => {
            const subs = submissions.filter(s => s.missionId === mission.id);
            const approvedCount = subs.filter(s => s.status === 'APPROVED').length;
            const audienceSize = mission.type === 'REQUESTED' ? (mission.targetStudentIds?.length || 0) : courseStudents.length;
            const expired = new Date(mission.dueAt).getTime() < Date.now();

            return (
              <div key={mission.id} className="card" style={{ padding: 18, opacity: mission.closedEarly || expired ? 0.75 : 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 280 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{mission.title}</strong>
                      <span className="badge badge-primary" style={{ fontSize: 10 }}>
                        {MISSION_TYPE_LABELS[mission.type] || mission.type}
                      </span>
                      {mission.category && (
                        <span className="badge badge-secondary" style={{ fontSize: 10 }}>
                          {mission.category}
                        </span>
                      )}
                      {mission.milestoneType === 'HERO' && (
                        <span className="badge badge-warning" style={{ fontSize: 10, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Trophy size={11} /> Marco de Herói
                        </span>
                      )}
                      {mission.skillId && (
                        <span className="badge badge-success" style={{ fontSize: 10 }}>Avalia: {skillLabel(mission.skillId) ?? 'habilidade removida'}</span>
                      )}
                    </div>

                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '8px 0 12px 0', lineHeight: 1.4 }}>
                      {mission.description}
                    </p>

                    {/* Attribute Pills */}
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                      <span style={{ color: 'var(--primary)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Zap size={13} /> +{mission.xpReward} XP
                      </span>
                      {mission.coinsReward && (
                        <span style={{ color: 'var(--accent)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Coins size={13} /> +{mission.coinsReward} Moedas
                        </span>
                      )}
                      {mission.statBonus && (
                        <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                          Bônus: {mission.statBonus.strength ? `+${mission.statBonus.strength} FOR ` : ''}
                          {mission.statBonus.intelligence ? `+${mission.statBonus.intelligence} INT ` : ''}
                          {mission.statBonus.dexterity ? `+${mission.statBonus.dexterity} DES` : ''}
                        </span>
                      )}
                      <span>
                        <Users size={12} style={{ verticalAlign: 'middle' }} /> Concluídas: <strong style={{ color: 'var(--text-primary)' }}>{approvedCount}/{audienceSize}</strong>
                      </span>
                      <span>
                        Prazo: <strong style={{ color: expired ? 'var(--danger)' : 'var(--text-primary)' }}>{new Date(mission.dueAt).toLocaleDateString('pt-BR')}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Actions Toolbar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button 
                      onClick={() => handleEditClick(mission)} 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                      title="Editar Atributos da Missão"
                    >
                      <Edit3 size={13} /> Editar
                    </button>

                    <button 
                      onClick={() => handleCloneClick(mission)} 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                      title="Duplicar esta Missão no BD"
                    >
                      <Copy size={13} /> Clonar
                    </button>

                    {!mission.closedEarly && !expired && (
                      <button 
                        onClick={() => handleCloseEarly(mission)} 
                        className="btn btn-secondary" 
                        style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                        title="Encerrar Inscrições Antecipadamente"
                      >
                        <Ban size={13} /> Encerrar
                      </button>
                    )}

                    <button 
                      onClick={() => handleDelete(mission)} 
                      className="btn btn-danger" 
                      style={{ padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                      title="Excluir Definitivamente do BD"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Validation Submissions Queue */}
      {activeTab === 'queue' && (
        <div>
          {pendingQueue.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <CheckCircle2 size={36} style={{ color: 'var(--success)', marginBottom: 12 }} />
              <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Nenhuma Entrega Pendente</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 6 }}>
                Todas as entregas de missões enviadas pelos alunos já foram avaliadas!
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {pendingQueue.map(({ submission, mission }) => {
                const student = students.find(s => s.id === submission.studentId);
                return (
                  <div key={submission.id} className="card" style={{ padding: 20, borderLeft: '4px solid var(--warning)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, flexWrap: 'wrap', gap: 12 }}>
                      <div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          {student?.name || submission.studentId}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700, marginTop: 2 }}>
                          Entregou a Missão: "{mission.title}"
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>
                          Enviado em: {new Date(submission.submittedAt).toLocaleString('pt-BR')}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.9rem', background: 'var(--primary-glow)', padding: '4px 10px', borderRadius: 'var(--radius-full)' }}>
                          <Zap size={14} style={{ verticalAlign: 'middle' }} /> +{mission.xpReward} XP
                        </span>
                        {mission.coinsReward && (
                          <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '0.9rem', background: 'var(--accent-glow)', padding: '4px 10px', borderRadius: 'var(--radius-full)' }}>
                            <Coins size={14} style={{ verticalAlign: 'middle' }} /> +{mission.coinsReward} Moedas
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Student Submission Evidence */}
                    {submission.evidenceText && (
                      <div style={{ background: 'var(--bg-tertiary)', padding: 12, borderRadius: 8, border: '1px solid var(--border)', marginBottom: 12 }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-tertiary)', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>
                          Evidência / Resposta do Aluno:
                        </span>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                          {submission.evidenceText}
                        </p>
                      </div>
                    )}

                    {mission.skillId && (
                      <div style={{ marginBottom: 14, padding: 12, borderRadius: 8, border: '1px solid var(--success)', background: 'var(--bg-tertiary)' }}>
                        <label htmlFor={`score-${submission.id}`} style={labelStyle}>
                          Nota da habilidade {skillLabel(mission.skillId)} (0–10, obrigatória para aprovar)
                        </label>
                        <input
                          id={`score-${submission.id}`}
                          type="number" min={0} max={10} step={0.5}
                          value={reviewScores[submission.id] ?? ''}
                          onChange={e => setReviewScores(prev => ({ ...prev, [submission.id]: e.target.value }))}
                          style={{ ...inputStyle, maxWidth: 140 }}
                        />
                      </div>
                    )}

                    {/* Teacher Feedback Note Input */}
                    <div style={{ marginBottom: 14 }}>
                      <label style={labelStyle}>Parecer Pedagógico de Avaliação (opcional):</label>
                      <input
                        placeholder="Escreva um comentário ou feedback para o estudante..."
                        value={reviewNotes[submission.id] || ''}
                        onChange={e => setReviewNotes(prev => ({ ...prev, [submission.id]: e.target.value }))}
                        style={{ ...inputStyle, fontSize: 13 }}
                      />
                    </div>

                    {/* Approval / Rejection Action Buttons */}
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                      <button 
                        onClick={() => handleReview(submission.id, 'REJECTED')} 
                        className="btn btn-secondary" 
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 13 }}
                      >
                        <XCircle size={15} style={{ color: 'var(--danger)' }} /> Recusar Entrega
                      </button>

                      <button 
                        onClick={() => handleReview(submission.id, 'APPROVED')} 
                        className="btn btn-primary" 
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 20px', fontSize: 13, fontWeight: 800 }}
                      >
                        <CheckCircle2 size={15} /> Aprovar & Creditar Recompensas
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
