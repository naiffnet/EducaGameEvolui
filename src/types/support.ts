export interface StudentAppointment {
  id: string;
  studentId: string;
  studentName: string;
  targetStaffId: string;
  targetStaffName: string;
  targetStaffRole: 'INSTRUCTOR' | 'COORDINATOR' | 'DIRECTOR' | 'COUNSELOR';
  mode: 'PRESENTIAL' | 'VIRTUAL';
  category: 'ACADEMIC_DOUBT' | 'PEDAGOGICAL_SUPPORT' | 'EMOTIONAL_SUPPORT' | 'COMPLAINT_SUGGESTION';
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:30"
  subject: string;
  notes?: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  meetingLink?: string;
  createdAt: string;
}

export interface SchoolReport {
  id: string;
  protocolNumber: string;
  isAnonymous: boolean;
  reporterStudentId?: string;
  reporterStudentName?: string;
  category: 'BULLYING' | 'CYBERBULLYING' | 'AGGRESSION' | 'DISCRIMINATION' | 'VANDALISM' | 'OTHER';
  urgency: 'NORMAL' | 'HIGH' | 'URGENT';
  location: string;
  incidentDate: string;
  description: string;
  involvedPeople?: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'ACTION_TAKEN' | 'ARCHIVED';
  resolutionNotes?: string;
  createdAt: string;
}
