import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { User, AttendanceRecord, Invoice } from '../../types';
import { PixelHero } from '../../components/PixelHero';
import { AnnouncementBoard } from '../../components/AnnouncementBoard';
import { FamilySurveyCard, PrivacyConsentCard } from '../../components/FamilyVoice';
import { termOf } from '../../engine/AcademicResult';
import { DirectMessaging } from '../../components/DirectMessaging';
import { SubjectSkillBoard } from '../../components/SubjectSkillBoard';
import { isModuleEnabled } from '../../config/modules';
import { getHeroFamily, getHeroTier, getSpecName, getTierTitle, resolveHeroSpec } from '../../engine/HeroCatalog';
import { buildSubjectProgress, parseSchoolYear } from '../../engine/SkillMasteryEngine';
import {
  attendanceStats, buildFamilyAlerts, buildHomeTips, buildRecentAchievements, masteredSkillsTimeline, summarizeMissions,
  MIN_ATTENDANCE, type FamilyAlert, type FamilyTab,
} from '../../engine/FamilyInsights';
import {
  Users, Award, Calendar, GraduationCap, DollarSign, BookOpen, CheckCircle2, XCircle, ShieldAlert,
  MessageSquare, LayoutDashboard, FileText, Home as HomeIcon, Trophy, Target,
} from 'lucide-react';

const ALERT_COLORS: Record<FamilyAlert['level'], { border: string; bg: string; label: string }> = {
  danger: { border: 'var(--danger, #dc2626)', bg: 'rgba(220, 38, 38, 0.07)', label: 'Importante' },
  warning: { border: 'var(--warning, #d97706)', bg: 'rgba(217, 119, 6, 0.08)', label: 'Atenção' },
  info: { border: 'var(--primary)', bg: 'rgba(94, 58, 238, 0.06)', label: 'Novidade' },
};

const SUBMISSION_STATUS = {
  APPROVED: { label: 'Aprovada', color: 'var(--success, #16a34a)' },
  PENDING: { label: 'Em análise', color: 'var(--warning, #d97706)' },
  REJECTED: { label: 'Refazer', color: 'var(--danger, #dc2626)' },
} as const;

function relativeDate(iso: string, now = new Date()): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  const days = Math.floor((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
  if (days <= 0) return 'hoje';
  if (days === 1) return 'ontem';
  if (days < 7) return `há ${days} dias`;
  return d.toLocaleDateString('pt-BR');
}

const sectionTitle: React.CSSProperties = { fontSize: '1.05rem', fontWeight: 800, margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' };

export const FamilyPortal: React.FC = () => {
  const { currentUser } = useAuth();
  const { config } = useSystem();
  const [students, setStudents] = useState<User[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<FamilyTab>('summary');

  useEffect(() => {
    if (currentUser && currentUser.role === 'GUARDIAN') {
      const linked = db.getStudentsForGuardian(currentUser.id);
      setStudents(linked);
      if (linked.length > 0 && !selectedStudentId) {
        setSelectedStudentId(linked[0].id);
      }
    }
  }, [currentUser, selectedStudentId]);

  const modules = config?.enabledModules;
  const show = {
    grades: isModuleEnabled(modules, 'gradebook'),
    skills: isModuleEnabled(modules, 'subject_skills'),
    attendance: isModuleEnabled(modules, 'attendance'),
    financial: isModuleEnabled(modules, 'financial'),
    missions: isModuleEnabled(modules, 'missions'),
    messages: isModuleEnabled(modules, 'messages'),
    heroes: isModuleEnabled(modules, 'rpg_heroes'),
  };

  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0];

  // Tudo o que o resumo precisa, recalculado só quando troca o dependente
  const data = useMemo(() => {
    if (!selectedStudent) return null;
    const now = new Date();
    const attendance: AttendanceRecord[] = db.getAttendanceRecords().filter((a: AttendanceRecord) => a.studentId === selectedStudent.id);
    const invoices = db.getInvoicesForStudent(selectedStudent.id);
    const submissions = db.getSubmissionsForStudent(selectedStudent.id);
    const academicRecord = db.getAcademicRecord(selectedStudent.id);
    const year = parseSchoolYear(selectedStudent.schoolClass);
    const allSkills = db.getSubjectSkills();
    const myAssessments = db.getSkillAssessments().filter(a => a.studentId === selectedStudent.id);
    const progress = year ? buildSubjectProgress(allSkills, myAssessments, selectedStudent.id, year) : null;
    const events = db.getHeroEvents().filter(e => e.studentId === selectedStudent.id);
    const ch = selectedStudent.rpgCharacter;
    const spec = ch ? resolveHeroSpec(ch.heroSpecId, ch.selectedClass) : undefined;
    return {
      now, attendance, invoices, submissions, academicRecord, progress, spec,
      attendanceSt: attendanceStats(attendance, now),
      missions: summarizeMissions(submissions),
      averageGrade: db.getAverageGrade(selectedStudent.id),
      overallProgress: db.getOverallProgress(selectedStudent.id),
      skillsMastered: progress?.reduce((n, p) => n + p.mastered, 0) ?? 0,
      skillsTotal: progress?.reduce((n, p) => n + p.total, 0) ?? 0,
      achievements: buildRecentAchievements(events, submissions, masteredSkillsTimeline(allSkills, myAssessments)),
      tips: buildHomeTips(spec ? getHeroFamily(spec.familyId) : undefined, progress),
    };
  }, [selectedStudent]);

  if (!currentUser || currentUser.role !== 'GUARDIAN') {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
        <ShieldAlert size={48} style={{ color: 'var(--warning)', marginBottom: 16 }} />
        <h2>Acesso Restrito</h2>
        <p>Esta página é reservada exclusivamente para contas de Responsáveis (Família).</p>
      </div>
    );
  }

  if (students.length === 0 || !selectedStudent || !data) {
    return (
      <div className="card" style={{ maxWidth: 650, margin: '40px auto', padding: 40, textAlign: 'center' }}>
        <Users size={56} style={{ color: 'var(--primary)', marginBottom: 16 }} />
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 8, color: 'var(--text-primary)' }}>
          Nenhum Dependente Vinculado
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
          Sua conta de Responsável (<strong>{currentUser.name}</strong>) ainda não possui nenhum estudante vinculado na secretaria escolar.
        </p>
        <div style={{ padding: '14px 18px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--text-tertiary)' }}>
          💡 Solicite à coordenação ou administração da escola para vincular seu e-mail (<code>{currentUser.email}</code>) à matrícula do seu filho.
        </div>
      </div>
    );
  }

  const { academicRecord, attendance: studentAttendance, invoices, attendanceSt, missions, spec } = data;
  const ch = selectedStudent.rpgCharacter;
  const firstName = selectedStudent.name.split(' ')[0];
  const alerts = buildFamilyAlerts({
    now: data.now, grades: academicRecord.grades, attendance: studentAttendance, invoices,
    submissions: data.submissions, notes: selectedStudent.teacherNotes, show,
  });
  const urgent = alerts.filter(a => a.level !== 'info').length;

  const tabs: { id: FamilyTab; label: string; icon: React.ReactNode; badge?: number; visible: boolean }[] = [
    { id: 'summary', label: 'Resumo', icon: <LayoutDashboard size={16} />, badge: urgent || undefined, visible: true },
    { id: 'academic', label: 'Boletim', icon: <GraduationCap size={16} />, visible: show.grades },
    { id: 'skills', label: 'Habilidades', icon: <Award size={16} />, visible: show.skills },
    { id: 'attendance', label: 'Frequência', icon: <Calendar size={16} />, visible: show.attendance },
    { id: 'financial', label: 'Financeiro', icon: <DollarSign size={16} />, visible: show.financial },
    { id: 'notes', label: 'Pareceres', icon: <FileText size={16} />, badge: selectedStudent.teacherNotes.length || undefined, visible: true },
    { id: 'messages', label: 'Mensagens', icon: <MessageSquare size={16} />, visible: show.messages },
  ];
  const visibleTabs = tabs.filter(t => t.visible);
  const tab = visibleTabs.some(t => t.id === activeTab) ? activeTab : 'summary';

  const metric = (value: React.ReactNode, label: string, color: string, hint?: string) => (
    <div style={{ textAlign: 'center', minWidth: 96 }} title={hint}>
      <div style={{ fontSize: 20, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{label}</div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '12px 0' }}>
      {/* Cabeçalho */}
      <div style={{
        background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)',
        border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '22px 26px',
        marginBottom: 20, boxShadow: 'var(--shadow-md)', display: 'flex', flexDirection: 'column', gap: 16,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)', fontSize: 12, fontWeight: 800, marginBottom: 4, letterSpacing: '.04em' }}>
              <Users size={16} /> PORTAL DA FAMÍLIA
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
              Olá, {currentUser.name.split(' ')[0]}! Veja como {firstName} está indo.
            </h1>
          </div>

          {students.length > 1 && (
            <div role="group" aria-label="Escolher dependente" style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-primary)', padding: 6, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              {students.map(st => (
                <button
                  key={st.id}
                  onClick={() => { setSelectedStudentId(st.id); setActiveTab('summary'); }}
                  aria-pressed={selectedStudent.id === st.id}
                  className={`btn ${selectedStudent.id === st.id ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '6px 14px', fontSize: 13, fontWeight: 700 }}
                >
                  {st.name.split(' ')[0]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between',
          background: 'var(--bg-primary)', padding: '14px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 260 }}>
            {ch && spec && show.heroes ? (
              <div style={{ width: 76, height: 90, borderRadius: 12, background: 'linear-gradient(#bfe6ff, #dff3ff)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                <PixelHero spec={spec} tier={getHeroTier(ch.level)} gender={ch.gender} appearance={ch.appearance} anim="idle" size={76}
                  ariaLabel={`Herói de ${firstName}: ${getTierTitle(spec, getHeroTier(ch.level), ch.gender ?? 'MALE')}`} />
              </div>
            ) : (
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={28} color="var(--primary)" />
              </div>
            )}
            <div>
              <h2 style={{ margin: '0 0 2px', fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>{selectedStudent.name}</h2>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                {selectedStudent.schoolClass ? `Turma ${selectedStudent.schoolClass}` : 'Sem turma'}
              </div>
              {ch && spec && show.heroes && (
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', marginTop: 4 }}>
                  {getHeroFamily(spec.familyId).emoji} {getTierTitle(spec, getHeroTier(ch.level), ch.gender ?? 'MALE')} · {getSpecName(spec, ch.gender ?? 'MALE')} · Nível {ch.level}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
            {show.grades && metric(
              data.averageGrade !== null ? data.averageGrade : '—',
              data.averageGrade !== null ? 'Média escolar' : 'Sem notas ainda',
              data.averageGrade === null ? 'var(--text-tertiary)' : data.averageGrade >= 7 ? 'var(--success)' : 'var(--warning)',
            )}
            {show.attendance && metric(
              attendanceSt.rate !== null ? `${attendanceSt.rate}%` : '—',
              attendanceSt.total ? `Frequência (${attendanceSt.present}/${attendanceSt.total} dias)` : 'Sem chamadas ainda',
              attendanceSt.rate === null ? 'var(--text-tertiary)' : attendanceSt.rate >= MIN_ATTENDANCE ? 'var(--success)' : 'var(--danger)',
            )}
            {show.skills && data.skillsTotal > 0 && metric(`${data.skillsMastered}/${data.skillsTotal}`, 'Habilidades dominadas', 'var(--primary)')}
            {show.missions && metric(missions.approved, missions.approved === 1 ? 'Missão concluída' : 'Missões concluídas', 'var(--primary)')}
          </div>
        </div>
      </div>

      {/* Abas */}
      <div role="tablist" aria-label="Seções do acompanhamento" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
        {visibleTabs.map(t => (
          <button
            key={t.id}
            role="tab"
            id={`family-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="family-tabpanel"
            onClick={() => setActiveTab(t.id)}
            className={`btn ${tab === t.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, whiteSpace: 'nowrap', padding: '8px 14px' }}
          >
            {t.icon} {t.label}
            {t.badge !== undefined && (
              <span aria-label={t.id === 'summary'
                ? `${t.badge} ${t.badge === 1 ? 'ponto' : 'pontos'} de atenção`
                : `${t.badge} ${t.badge === 1 ? 'item' : 'itens'}`} style={{
                minWidth: 18, height: 18, borderRadius: 9, fontSize: 11, fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px',
                background: t.id === 'summary' ? 'var(--danger, #dc2626)' : 'rgba(0,0,0,.12)', color: t.id === 'summary' ? '#fff' : 'inherit',
              }}>{t.badge}</span>
            )}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="family-tabpanel" aria-labelledby={`family-tab-${tab}`}>
        {/* RESUMO */}
        {tab === 'summary' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {currentUser && <PrivacyConsentCard key={`consent-${selectedStudent.id}`} guardian={currentUser} student={selectedStudent} />}
            {/* Precisa de atenção */}
            <section className="card" aria-labelledby="fam-attention">
              <h3 id="fam-attention" style={sectionTitle}><Target size={18} style={{ color: 'var(--danger, #dc2626)' }} /> O que precisa de atenção</h3>
              {alerts.length === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(22, 163, 74, 0.08)', color: 'var(--text-primary)' }}>
                  <CheckCircle2 size={20} style={{ color: 'var(--success, #16a34a)' }} />
                  <span><strong>Tudo em dia!</strong> Nenhum ponto de atenção no momento.</span>
                </div>
              ) : (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {alerts.map(a => (
                    <li key={a.id} style={{
                      display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', borderRadius: 'var(--radius-md)',
                      background: ALERT_COLORS[a.level].bg, borderLeft: `4px solid ${ALERT_COLORS[a.level].border}`,
                    }}>
                      <span aria-hidden="true" style={{ fontSize: 20, lineHeight: 1 }}>{a.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: ALERT_COLORS[a.level].border }}>{ALERT_COLORS[a.level].label}</div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{a.title}</div>
                        {a.detail && <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{a.detail}</div>}
                      </div>
                      {a.tab !== 'summary' && visibleTabs.some(t => t.id === a.tab) && (
                        <button className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px', whiteSpace: 'nowrap' }} onClick={() => setActiveTab(a.tab)}>
                          Ver detalhes
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 18 }}>
              {/* Conquistas recentes */}
              <section className="card" aria-labelledby="fam-achievements">
                <h3 id="fam-achievements" style={sectionTitle}><Trophy size={18} style={{ color: '#d97706' }} /> Conquistas recentes</h3>
                {data.achievements.length === 0 ? (
                  <p style={{ color: 'var(--text-tertiary)', fontSize: 13, margin: 0 }}>
                    Ainda não há conquistas registradas. Elas aparecem aqui quando {firstName} domina uma habilidade ou conclui uma missão.
                  </p>
                ) : (
                  <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {data.achievements.map(a => (
                      <li key={a.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        <span aria-hidden="true" style={{ fontSize: 18, width: 26, textAlign: 'center' }}>{a.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{a.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                            {relativeDate(a.date, data.now)}{a.detail ? ` · ${a.detail}` : ''}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              {/* Missões */}
              {show.missions && (
                <section className="card" aria-labelledby="fam-missions">
                  <h3 id="fam-missions" style={sectionTitle}><BookOpen size={18} style={{ color: 'var(--accent)' }} /> Missões e entregas</h3>
                  <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                    {([['APPROVED', missions.approved], ['PENDING', missions.pending], ['REJECTED', missions.rejected]] as const).map(([k, n]) => (
                      <div key={k} style={{ flex: 1, textAlign: 'center', padding: '10px 6px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)' }}>
                        <div style={{ fontSize: 20, fontWeight: 800, color: SUBMISSION_STATUS[k].color }}>{n}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{SUBMISSION_STATUS[k].label}</div>
                      </div>
                    ))}
                  </div>
                  {missions.latest.length === 0 ? (
                    <p style={{ color: 'var(--text-tertiary)', fontSize: 13, margin: 0 }}>{firstName} ainda não entregou nenhuma missão.</p>
                  ) : (
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {missions.latest.slice(0, 4).map(s => (
                        <li key={s.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13 }}>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {s.missionTitle ?? 'Missão'}
                          </span>
                          <span style={{ fontWeight: 700, color: SUBMISSION_STATUS[s.status].color, whiteSpace: 'nowrap' }}>
                            {SUBMISSION_STATUS[s.status].label} · {relativeDate(s.reviewedAt ?? s.submittedAt, data.now)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </div>

            {/* Como ajudar em casa */}
            <section className="card" aria-labelledby="fam-home">
              <h3 id="fam-home" style={sectionTitle}><HomeIcon size={18} style={{ color: 'var(--success, #16a34a)' }} /> Como ajudar em casa</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: 18 }}>
                {data.tips.learningStyle && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 6 }}>Jeito de aprender</div>
                    <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{data.tips.learningStyle}</p>
                    {data.tips.strengths.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {data.tips.strengths.map(s => (
                          <span key={s} style={{ fontSize: 12, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: 'rgba(22,163,74,.1)', color: 'var(--success, #16a34a)' }}>💪 {s}</span>
                        ))}
                      </div>
                    )}
                    <p style={{ margin: '8px 0 0', fontSize: 11, color: 'var(--text-tertiary)' }}>
                      Baseado na família de herói que {firstName} escolheu. É uma afinidade, não um diagnóstico.
                    </p>
                  </div>
                )}
                {data.tips.encourage.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 6 }}>Vale incentivar</div>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {data.tips.encourage.map(g => <li key={g}>{g}</li>)}
                    </ul>
                  </div>
                )}
                {show.skills && data.tips.nextSkills.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 6 }}>Pergunte como está indo em</div>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {data.tips.nextSkills.map(s => (
                        <li key={s.subject} style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                          <span aria-hidden="true">{s.emoji}</span> <strong style={{ color: 'var(--text-primary)' }}>{s.title}</strong>
                          <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}> · {s.subject}{s.inProgress ? ' · em andamento' : ' · próxima'}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            {currentUser && <FamilySurveyCard guardian={currentUser} />}

            <AnnouncementBoard />
          </div>
        )}

        {/* HABILIDADES */}
        {tab === 'skills' && (
          <SubjectSkillBoard key={selectedStudent.id} student={selectedStudent} readOnlyAudience="guardian" />
        )}

        {/* BOLETIM */}
        {tab === 'academic' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card">
              <h3 style={sectionTitle}><Award size={18} style={{ color: 'var(--primary)' }} /> Boletim escolar</h3>
              {academicRecord.grades.length === 0 ? (
                <p style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>Nenhuma nota lançada até o momento.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border)' }}>
                        <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Disciplina / Curso</th>
                        <th scope="col" style={{ padding: '12px 14px', textAlign: 'center', fontSize: 12 }}>Nota (0-10)</th>
                        <th scope="col" style={{ padding: '12px 14px', textAlign: 'center', fontSize: 12 }}>Conceito</th>
                        <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Professor</th>
                        <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Observações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {academicRecord.grades.slice().sort((a, b) => a.courseName.localeCompare(b.courseName) || (a.kind === 'RECUPERACAO' ? 9 : termOf(a)) - (b.kind === 'RECUPERACAO' ? 9 : termOf(b))).map(g => (
                        <tr key={g.id} style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '12px 14px', fontWeight: 700, fontSize: 13 }}>
                            {g.courseName}{' '}
                            <span style={{ fontWeight: 400, color: 'var(--text-tertiary)' }}>· {g.kind === 'RECUPERACAO' ? 'Recuperação' : `${termOf(g)}º bimestre`}</span>
                          </td>
                          <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: 800, color: g.grade >= 7 ? 'var(--success)' : g.grade >= 5 ? 'var(--warning)' : 'var(--danger)' }}>
                            {g.grade.toFixed(1)}
                          </td>
                          <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                            <span className="badge badge-info">{g.concept}</span>
                          </td>
                          <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{g.instructorName}</td>
                          <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-tertiary)' }}>{g.observations || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card">
              <h3 style={sectionTitle}><BookOpen size={18} style={{ color: 'var(--accent)' }} /> Cursos e progresso ({data.overallProgress}% no geral)</h3>
              {academicRecord.enrollmentHistory.length === 0 ? (
                <p style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>{firstName} não está matriculado(a) em cursos no momento.</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 14 }}>
                  {academicRecord.enrollmentHistory.map(e => (
                    <div key={e.id} style={{ padding: 16, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{e.courseName}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 8 }}>
                        <span>Status: <strong style={{ color: 'var(--primary)' }}>{e.status === 'active' ? 'Em andamento' : e.status === 'completed' ? 'Concluído' : 'Trancado'}</strong></span>
                        <span>{e.progressPercent}% concluído</span>
                      </div>
                      <div role="progressbar" aria-valuenow={e.progressPercent} aria-valuemin={0} aria-valuemax={100} aria-label={`Progresso em ${e.courseName}`}
                        style={{ width: '100%', height: 6, background: 'var(--bg-primary)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${e.progressPercent}%`, height: '100%', background: 'var(--primary)', borderRadius: 3 }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FREQUÊNCIA */}
        {tab === 'attendance' && (
          <div className="card">
            <h3 style={sectionTitle}><Calendar size={18} style={{ color: 'var(--primary)' }} /> Presença nas aulas</h3>
            {studentAttendance.length === 0 ? (
              <p style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>Nenhuma chamada registrada para {firstName} ainda.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border)' }}>
                      <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Data</th>
                      <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Turma</th>
                      <th scope="col" style={{ padding: '12px 14px', textAlign: 'center', fontSize: 12 }}>Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentAttendance.slice().reverse().map((att: AttendanceRecord) => (
                      <tr key={att.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 600 }}>
                          {new Date(att.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                        </td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{att.schoolClass}</td>
                        <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                          {att.present ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--success)', fontWeight: 700, fontSize: 13 }}>
                              <CheckCircle2 size={16} /> Presente
                            </span>
                          ) : (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--danger)', fontWeight: 700, fontSize: 13 }}>
                              <XCircle size={16} /> Falta
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* FINANCEIRO */}
        {tab === 'financial' && (
          <div className="card">
            <h3 style={sectionTitle}><DollarSign size={18} style={{ color: 'var(--success)' }} /> Mensalidades</h3>
            {invoices.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                <CheckCircle2 size={32} style={{ color: 'var(--success)', marginBottom: 8 }} />
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-primary)' }}>Nenhuma cobrança lançada.</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border)' }}>
                      <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Descrição</th>
                      <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Vencimento</th>
                      <th scope="col" style={{ padding: '12px 14px', textAlign: 'right', fontSize: 12 }}>Valor</th>
                      <th scope="col" style={{ padding: '12px 14px', textAlign: 'center', fontSize: 12 }}>Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv: Invoice) => (
                      <tr key={inv.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '12px 14px', fontWeight: 600, fontSize: 13 }}>{inv.description}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
                          {new Date(inv.dueDate + 'T12:00:00').toLocaleDateString('pt-BR')}
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 700, fontSize: 13 }}>
                          {inv.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                          {inv.status === 'PAID' && <span className="badge badge-success">Pago</span>}
                          {inv.status === 'PENDING' && <span className="badge badge-warning">A vencer</span>}
                          {inv.status === 'OVERDUE' && <span className="badge badge-danger">Em atraso</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* PARECERES */}
        {tab === 'notes' && (
          <div className="card">
            <h3 style={sectionTitle}><FileText size={18} style={{ color: 'var(--primary)' }} /> Pareceres dos professores</h3>
            {selectedStudent.teacherNotes.length === 0 ? (
              <p style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>Nenhum parecer registrado até o momento.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {selectedStudent.teacherNotes.slice().sort((a, b) => b.date.localeCompare(a.date)).map(n => (
                  <div key={n.id} style={{ padding: 16, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 13 }}>{n.teacherName}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{new Date(n.date).toLocaleDateString('pt-BR')}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{n.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MENSAGENS */}
        {tab === 'messages' && <DirectMessaging />}
      </div>
    </div>
  );
};
