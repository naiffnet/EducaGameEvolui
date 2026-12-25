import type { StudentAppointment, SchoolReport } from '../../types';

export const INITIAL_STUDENT_APPOINTMENTS: StudentAppointment[] = [
  {
    id: 'appt-1',
    studentId: 'user-student-1',
    studentName: 'Ana Silva',
    targetStaffId: 'user-instructor',
    targetStaffName: 'Prof. Marcos Paulo',
    targetStaffRole: 'INSTRUCTOR',
    mode: 'VIRTUAL',
    category: 'ACADEMIC_DOUBT',
    date: '2026-07-25',
    timeSlot: '14:30',
    subject: 'Dúvida sobre componentes em React',
    notes: 'Preciso de ajuda no exercício de State Hooks.',
    status: 'CONFIRMED',
    meetingLink: 'https://meet.google.com/abc-defg-hij',
    createdAt: new Date().toISOString(),
  },
];

export const INITIAL_SCHOOL_REPORTS: SchoolReport[] = [
  {
    id: 'rep-1',
    protocolNumber: 'PROT-2026-9821',
    isAnonymous: true,
    category: 'BULLYING',
    urgency: 'HIGH',
    location: 'Pátio Central / Intervalo',
    incidentDate: '2026-07-20',
    description: 'Relato de comentários ofensivos recorrentes praticados contra alunos do 9º Ano A durante a saída.',
    involvedPeople: 'Grupo de alunos do 9º Ano',
    status: 'UNDER_REVIEW',
    resolutionNotes: 'A coordenação pedagógica agendou conversa preventiva com a turma.',
    createdAt: new Date().toISOString(),
  },
];
